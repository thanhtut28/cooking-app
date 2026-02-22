import { Context, Effect, Layer } from "effect";

import { formatUnknownCause } from "../errors";
import type { ParsedRecipe } from "../types";
import { buildNarrativeRecipe } from "./recipeNarrativeEnricher/buildRecipe";
import {
  OPENAI_MAX_ATTEMPTS,
  OPENAI_PASS_ONE_SYSTEM_PROMPT,
  OPENAI_PASS_TWO_SYSTEM_PROMPT,
  OPENAI_RETRY_BACKOFF_MS,
  buildPassOneUserPayload,
  buildPassTwoUserPayload,
  normalizeEnvString,
  resolveOpenAiModelConfig,
  resolveOpenAiRedactedPreviewChars,
  resolveOpenAiRepairMaxAttempts,
  resolveOpenAiRepairPassEnabled,
  resolveOpenAiTimeoutMs,
  resolveRecipeAwareTimeoutMs,
} from "./recipeNarrativeEnricher/config";
import { toOpenAiNarrativeError } from "./recipeNarrativeEnricher/errors";
import { formatFailureLabel, parseAiRecipeShape } from "./recipeNarrativeEnricher/helpers";
import {
  AI_ATTEMPT_MODES,
  type OpenAiNarrativeError,
} from "./recipeNarrativeEnricher/mode";
import {
  type OpenAiPassOneOutput,
  type OpenAiPassTwoOutput,
  openAiPassOneSchema,
  openAiPassTwoSchema,
} from "./recipeNarrativeEnricher/schemas";
import {
  requestOpenAiRepairPass,
  requestOpenAiStructuredPass,
} from "./recipeNarrativeEnricher/aiClient";

export interface RecipeNarrativeEnricher {
  readonly enrichParsedRecipe: (recipe: ParsedRecipe) => Effect.Effect<ParsedRecipe, never, never>;
}

export const RecipeNarrativeEnricher = Context.GenericTag<RecipeNarrativeEnricher>(
  "backend/RecipeNarrativeEnricher"
);

function toCombinedPayload(
  passOneOutput: OpenAiPassOneOutput,
  passTwoOutput: OpenAiPassTwoOutput | null
): Record<string, unknown> {
  return {
    title: passTwoOutput?.title ?? null,
    description: passTwoOutput?.description ?? null,
    narrativeContent: {
      openingLine: passOneOutput.openingLine,
      completionLine: passOneOutput.completionLine,
      nutritionNotes: passTwoOutput?.nutritionNotes ?? [],
      stepNarratives: passOneOutput.stepNarratives,
    },
    nutritionTotals: passTwoOutput?.nutritionTotals ?? null,
  };
}

function isRepairEligible(error: OpenAiNarrativeError): boolean {
  return (
    error.kind === "no_output" ||
    error.kind === "invalid_json" ||
    error.kind === "schema_mismatch" ||
    error.kind === "unknown_error"
  );
}

function toFailureChainLabel(chain: readonly string[]): string {
  if (chain.length === 0) {
    return "";
  }
  return ` chain: ${chain.join(" -> ")}`;
}

function logAttemptFailure(options: {
  pass: "narrative_required" | "narrative_optional";
  attempt: number;
  model: string;
  mode: string;
  error: OpenAiNarrativeError;
  event?: "recipe.enrichment.attempt.failed" | "recipe.enrichment.attempt.recovery";
}) {
  console.warn(options.event ?? "recipe.enrichment.attempt.failed", {
    pass: options.pass,
    attempt: options.attempt,
    model: options.model,
    mode: options.mode,
    errorKind: options.error.kind,
    retriable: options.error.retriable,
    message: options.error.message,
    ...options.error.diagnostics,
  });
}

export const RecipeNarrativeEnricherLive = Layer.succeed(RecipeNarrativeEnricher, {
  enrichParsedRecipe: (recipe) =>
    Effect.gen(function* () {
      const openAiKey = normalizeEnvString(process.env.OPENAI_API_KEY);
      const configuredModels = resolveOpenAiModelConfig();
      const configuredTimeoutBaseMs = resolveOpenAiTimeoutMs(
        normalizeEnvString(process.env.OPENAI_RECIPE_TIMEOUT_MS)
      );
      const configuredTimeoutMs = resolveRecipeAwareTimeoutMs(configuredTimeoutBaseMs, recipe);
      const repairPassEnabled = resolveOpenAiRepairPassEnabled(
        normalizeEnvString(process.env.OPENAI_RECIPE_REPAIR_PASS_ENABLED)
      );
      const repairMaxAttempts = resolveOpenAiRepairMaxAttempts(
        normalizeEnvString(process.env.OPENAI_RECIPE_REPAIR_MAX_ATTEMPTS)
      );
      const redactedPreviewChars = resolveOpenAiRedactedPreviewChars(
        normalizeEnvString(process.env.OPENAI_REDACTED_PREVIEW_CHARS)
      );

      if (!openAiKey) {
        return buildNarrativeRecipe(recipe, {
          provider: "heuristic",
          warnings: ["OPENAI_API_KEY is not configured. Used heuristic narrative enrichment."],
        });
      }

      let passOneOutput: OpenAiPassOneOutput | null = null;
      let passOneModel: string | undefined;
      let passOneLastError: OpenAiNarrativeError | null = null;
      let passOneAttempts = 0;
      let passOneRepairAttempts = 0;
      const passOneFailureChain: string[] = [];

      while (passOneAttempts < OPENAI_MAX_ATTEMPTS && passOneOutput === null) {
        const attemptMode =
          AI_ATTEMPT_MODES[Math.min(passOneAttempts, AI_ATTEMPT_MODES.length - 1)] ??
          "compact_retry";
        const attemptModel =
          passOneAttempts === 0 ? configuredModels.primary : configuredModels.retry;
        passOneAttempts += 1;

        const attempt = yield* Effect.either(
          Effect.tryPromise({
            try: () =>
              requestOpenAiStructuredPass({
                apiKey: openAiKey,
                model: attemptModel,
                timeoutMs: configuredTimeoutMs,
                mode: attemptMode,
                pass: "required",
                systemPrompt: OPENAI_PASS_ONE_SYSTEM_PROMPT,
                promptPayload: buildPassOneUserPayload(recipe, attemptMode),
                schema: openAiPassOneSchema,
                redactedPreviewChars,
              }),
            catch: (cause) =>
              toOpenAiNarrativeError(cause, configuredTimeoutMs, redactedPreviewChars),
          })
        );

        if (attempt._tag === "Right") {
          passOneOutput = attempt.right.output;
          passOneModel = attempt.right.model;
          break;
        }

        passOneLastError = attempt.left;
        passOneFailureChain.push(`structured:${attemptMode}:${passOneLastError.kind}`);
        logAttemptFailure({
          pass: "narrative_required",
          attempt: passOneAttempts,
          model: attemptModel,
          mode: attemptMode,
          error: passOneLastError,
        });

        if (!passOneLastError.retriable || passOneAttempts >= OPENAI_MAX_ATTEMPTS) {
          break;
        }

        yield* Effect.sleep(OPENAI_RETRY_BACKOFF_MS);
      }

      if (
        passOneOutput === null &&
        passOneLastError !== null &&
        repairPassEnabled &&
        repairMaxAttempts > 0 &&
        isRepairEligible(passOneLastError)
      ) {
        while (passOneRepairAttempts < repairMaxAttempts && passOneOutput === null) {
          passOneRepairAttempts += 1;

          const attempt = yield* Effect.either(
            Effect.tryPromise({
              try: () =>
                requestOpenAiRepairPass({
                  apiKey: openAiKey,
                  model: configuredModels.retry,
                  timeoutMs: configuredTimeoutMs,
                  mode: "compact_retry",
                  pass: "required",
                  systemPrompt: OPENAI_PASS_ONE_SYSTEM_PROMPT,
                  promptPayload: buildPassOneUserPayload(recipe, "compact_retry"),
                  schema: openAiPassOneSchema,
                  redactedPreviewChars,
                }),
              catch: (cause) =>
                toOpenAiNarrativeError(cause, configuredTimeoutMs, redactedPreviewChars),
            })
          );

          if (attempt._tag === "Right") {
            passOneOutput = attempt.right.output;
            passOneModel = attempt.right.model;
            console.warn("recipe.enrichment.attempt.recovery", {
              pass: "narrative_required",
              attempt: passOneRepairAttempts,
              model: configuredModels.retry,
              mode: "json_repair",
              status: "succeeded",
            });
            break;
          }

          passOneLastError = attempt.left;
          passOneFailureChain.push(`repair:${passOneLastError.kind}`);
          logAttemptFailure({
            event: "recipe.enrichment.attempt.recovery",
            pass: "narrative_required",
            attempt: passOneRepairAttempts,
            model: configuredModels.retry,
            mode: "json_repair",
            error: passOneLastError,
          });

          if (!passOneLastError.retriable || passOneRepairAttempts >= repairMaxAttempts) {
            break;
          }

          yield* Effect.sleep(OPENAI_RETRY_BACKOFF_MS);
        }
      }

      if (!passOneOutput) {
        const failureLabel = passOneLastError
          ? formatFailureLabel(passOneLastError)
          : "[unknown_error] Unknown OpenAI error";
        const failureChainLabel = toFailureChainLabel(passOneFailureChain);

        console.warn("recipe.enrichment.final.fallback", {
          pass: "narrative_required",
          structuredAttempts: passOneAttempts,
          repairAttempts: passOneRepairAttempts,
          modelPrimary: configuredModels.primary,
          modelRetry: configuredModels.retry,
          failureKind: passOneLastError?.kind,
          failureMessage: passOneLastError?.message,
          failureChain: passOneFailureChain.join(" -> "),
          ...(passOneLastError?.diagnostics ?? {}),
        });

        return buildNarrativeRecipe(recipe, {
          provider: "heuristic",
          model: passOneModel ?? configuredModels.primary,
          warnings: [
            `AI enrichment failed after ${passOneAttempts} structured attempt(s) and ${passOneRepairAttempts} repair attempt(s): ${failureLabel}${failureChainLabel}`,
          ],
        });
      }

      let passTwoOutput: OpenAiPassTwoOutput | null = null;
      let passTwoModel: string | undefined;
      let passTwoLastError: OpenAiNarrativeError | null = null;
      let passTwoAttempts = 0;
      let passTwoRepairAttempts = 0;
      const passTwoFailureChain: string[] = [];

      while (passTwoAttempts < OPENAI_MAX_ATTEMPTS && passTwoOutput === null) {
        const attemptMode =
          AI_ATTEMPT_MODES[Math.min(passTwoAttempts, AI_ATTEMPT_MODES.length - 1)] ??
          "compact_retry";
        const attemptModel =
          passTwoAttempts === 0 ? configuredModels.primary : configuredModels.retry;
        passTwoAttempts += 1;

        const attempt = yield* Effect.either(
          Effect.tryPromise({
            try: () =>
              requestOpenAiStructuredPass({
                apiKey: openAiKey,
                model: attemptModel,
                timeoutMs: configuredTimeoutMs,
                mode: attemptMode,
                pass: "optional",
                systemPrompt: OPENAI_PASS_TWO_SYSTEM_PROMPT,
                promptPayload: buildPassTwoUserPayload(recipe, attemptMode, passOneOutput),
                schema: openAiPassTwoSchema,
                redactedPreviewChars,
              }),
            catch: (cause) =>
              toOpenAiNarrativeError(cause, configuredTimeoutMs, redactedPreviewChars),
          })
        );

        if (attempt._tag === "Right") {
          passTwoOutput = attempt.right.output;
          passTwoModel = attempt.right.model;
          break;
        }

        passTwoLastError = attempt.left;
        passTwoFailureChain.push(`structured:${attemptMode}:${passTwoLastError.kind}`);
        logAttemptFailure({
          pass: "narrative_optional",
          attempt: passTwoAttempts,
          model: attemptModel,
          mode: attemptMode,
          error: passTwoLastError,
        });

        if (!passTwoLastError.retriable || passTwoAttempts >= OPENAI_MAX_ATTEMPTS) {
          break;
        }

        yield* Effect.sleep(OPENAI_RETRY_BACKOFF_MS);
      }

      if (
        passTwoOutput === null &&
        passTwoLastError !== null &&
        repairPassEnabled &&
        repairMaxAttempts > 0 &&
        (passTwoLastError.kind === "no_output" ||
          passTwoLastError.kind === "invalid_json" ||
          passTwoLastError.kind === "schema_mismatch")
      ) {
        while (passTwoRepairAttempts < repairMaxAttempts && passTwoOutput === null) {
          passTwoRepairAttempts += 1;

          const attempt = yield* Effect.either(
            Effect.tryPromise({
              try: () =>
                requestOpenAiRepairPass({
                  apiKey: openAiKey,
                  model: configuredModels.retry,
                  timeoutMs: configuredTimeoutMs,
                  mode: "compact_retry",
                  pass: "optional",
                  systemPrompt: OPENAI_PASS_TWO_SYSTEM_PROMPT,
                  promptPayload: buildPassTwoUserPayload(
                    recipe,
                    "compact_retry",
                    passOneOutput,
                  ),
                  schema: openAiPassTwoSchema,
                  redactedPreviewChars,
                }),
              catch: (cause) =>
                toOpenAiNarrativeError(cause, configuredTimeoutMs, redactedPreviewChars),
            })
          );

          if (attempt._tag === "Right") {
            passTwoOutput = attempt.right.output;
            passTwoModel = attempt.right.model;
            console.warn("recipe.enrichment.attempt.recovery", {
              pass: "narrative_optional",
              attempt: passTwoRepairAttempts,
              model: configuredModels.retry,
              mode: "json_repair",
              status: "succeeded",
            });
            break;
          }

          passTwoLastError = attempt.left;
          passTwoFailureChain.push(`repair:${passTwoLastError.kind}`);
          logAttemptFailure({
            event: "recipe.enrichment.attempt.recovery",
            pass: "narrative_optional",
            attempt: passTwoRepairAttempts,
            model: configuredModels.retry,
            mode: "json_repair",
            error: passTwoLastError,
          });

          if (!passTwoLastError.retriable || passTwoRepairAttempts >= repairMaxAttempts) {
            break;
          }

          yield* Effect.sleep(OPENAI_RETRY_BACKOFF_MS);
        }
      }

      const combinedPayload = toCombinedPayload(passOneOutput, passTwoOutput);
      const parsed = parseAiRecipeShape({ payload: combinedPayload });

      const warnings: string[] = [];
      if (!passTwoOutput && passTwoLastError) {
        warnings.push(
          `AI polish enrichment degraded after ${passTwoAttempts} structured attempt(s) and ${passTwoRepairAttempts} repair attempt(s): ${formatFailureLabel(passTwoLastError)}${toFailureChainLabel(passTwoFailureChain)}`
        );
      }

      return buildNarrativeRecipe(recipe, {
        provider: "openai",
        model: passTwoModel ?? passOneModel ?? configuredModels.primary,
        title: parsed.title,
        description: parsed.description,
        rewrittenSteps: parsed.rewrittenSteps,
        stepHints: parsed.stepHints,
        openingLine: parsed.openingLine,
        completionLine: parsed.completionLine,
        nutritionNotes: parsed.nutritionNotes,
        aiNutritionTotals: parsed.aiNutritionTotals,
        warnings,
      });
    }).pipe(
      Effect.catchAll((cause) =>
        Effect.succeed(
          buildNarrativeRecipe(recipe, {
            provider: "heuristic",
            warnings: [`AI enrichment fallback applied: ${formatUnknownCause(cause)}`],
          })
        )
      )
    ),
});
