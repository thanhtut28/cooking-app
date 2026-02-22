import type { ParsedRecipe } from "../../types";
import type { AiRequestMode, OpenAiModelConfig } from "./mode";
import type { OpenAiPassOneOutput } from "./schemas";

export const OPENAI_DEFAULT_MODEL = "gpt-4.1-mini";
export const OPENAI_DEFAULT_RETRY_MODEL = "gpt-4o";
export const OPENAI_DEFAULT_TIMEOUT_MS = 50_000;
export const OPENAI_MIN_TIMEOUT_MS = 5_000;
export const OPENAI_MAX_TIMEOUT_MS = 120_000;
export const OPENAI_MAX_ATTEMPTS = 2;
export const OPENAI_RETRY_BACKOFF_MS = 350;
export const OPENAI_DEFAULT_REPAIR_PASS_ENABLED = true;
export const OPENAI_DEFAULT_REPAIR_MAX_ATTEMPTS = 1;
export const OPENAI_DEFAULT_REDACTED_PREVIEW_CHARS = 160;
const OPENAI_COMPLEXITY_TIMEOUT_THRESHOLD = 32;
const OPENAI_COMPLEXITY_TIMEOUT_STEP_MS = 900;
const OPENAI_MAX_OUTPUT_TOKENS_PASS_ONE_RICH = 1100;
const OPENAI_MAX_OUTPUT_TOKENS_PASS_ONE_COMPACT_RETRY = 920;
const OPENAI_MAX_OUTPUT_TOKENS_PASS_TWO_RICH = 720;
const OPENAI_MAX_OUTPUT_TOKENS_PASS_TWO_COMPACT_RETRY = 420;
const OPENAI_MAX_OUTPUT_TOKENS_REPAIR = 1100;
const OPENAI_TITLE_CHAR_LIMIT = 140;
const OPENAI_DESCRIPTION_CHAR_LIMIT_RICH = 420;
const OPENAI_DESCRIPTION_CHAR_LIMIT_COMPACT_RETRY = 240;
const OPENAI_STEP_CHAR_LIMIT_RICH = 280;
const OPENAI_STEP_CHAR_LIMIT_COMPACT_RETRY = 150;

export const OPENAI_PASS_ONE_SYSTEM_PROMPT = [
   "You are a premium narrative cooking assistant.",
   "Return only values that satisfy the provided output schema.",
   "Preserve the original cooking intent and step order.",
   "Generate one narrative entry per recipe step with matching stepIndex.",
   "Checklist items must be short, actionable micro tasks (2-4 per step when meaningful).",
   "Tone: cozy premium helper chef, warm and confident, never childish.",
   "Use clear kitchen language and avoid filler.",
].join("\n");

export const OPENAI_PASS_TWO_SYSTEM_PROMPT = [
   "You enrich recipe metadata with concise polish.",
   "Return only values that satisfy the provided output schema.",
   "If uncertain, use null for title/description or null numeric values.",
   "Keep nutrition notes practical, short, and non-medical.",
   "Do not repeat step-by-step instructions.",
].join("\n");

function clampNumber(value: number, min: number, max: number): number {
   return Math.min(max, Math.max(min, value));
}

function parseBooleanEnv(rawValue: string | undefined, fallback: boolean): boolean {
   if (!rawValue) {
      return fallback;
   }

   const normalized = rawValue.trim().toLowerCase();
   if (["1", "true", "yes", "on"].includes(normalized)) {
      return true;
   }
   if (["0", "false", "no", "off"].includes(normalized)) {
      return false;
   }
   return fallback;
}

export function normalizeEnvString(rawValue: string | undefined): string | undefined {
   const normalized = rawValue?.trim();
   if (!normalized) {
      return undefined;
   }

   const lowered = normalized.toLowerCase();
   if (lowered === "undefined" || lowered === "null") {
      return undefined;
   }

   return normalized;
}

export function resolveOpenAiTimeoutMs(rawValue: string | undefined): number {
   if (!rawValue) {
      return OPENAI_DEFAULT_TIMEOUT_MS;
   }

   const parsed = Number.parseInt(rawValue.trim(), 10);
   if (!Number.isFinite(parsed)) {
      return OPENAI_DEFAULT_TIMEOUT_MS;
   }

   return clampNumber(parsed, OPENAI_MIN_TIMEOUT_MS, OPENAI_MAX_TIMEOUT_MS);
}

export function resolveOpenAiRepairPassEnabled(rawValue: string | undefined): boolean {
   return parseBooleanEnv(rawValue, OPENAI_DEFAULT_REPAIR_PASS_ENABLED);
}

export function resolveOpenAiRepairMaxAttempts(rawValue: string | undefined): number {
   if (!rawValue) {
      return OPENAI_DEFAULT_REPAIR_MAX_ATTEMPTS;
   }

   const parsed = Number.parseInt(rawValue.trim(), 10);
   if (!Number.isFinite(parsed)) {
      return OPENAI_DEFAULT_REPAIR_MAX_ATTEMPTS;
   }

   return Math.max(0, Math.min(3, parsed));
}

export function resolveOpenAiRedactedPreviewChars(rawValue: string | undefined): number {
   if (!rawValue) {
      return OPENAI_DEFAULT_REDACTED_PREVIEW_CHARS;
   }

   const parsed = Number.parseInt(rawValue.trim(), 10);
   if (!Number.isFinite(parsed)) {
      return OPENAI_DEFAULT_REDACTED_PREVIEW_CHARS;
   }

   return Math.max(40, Math.min(320, parsed));
}

export function resolveOpenAiModelConfig(): OpenAiModelConfig {
   const legacyModel = normalizeEnvString(process.env.OPENAI_RECIPE_MODEL);
   const primaryModel =
      normalizeEnvString(process.env.OPENAI_RECIPE_MODEL_PRIMARY) ||
      legacyModel ||
      OPENAI_DEFAULT_MODEL;
   const retryModel =
      normalizeEnvString(process.env.OPENAI_RECIPE_MODEL_RETRY) ||
      normalizeEnvString(process.env.OPENAI_RECIPE_MODEL_PRIMARY) ||
      legacyModel ||
      OPENAI_DEFAULT_RETRY_MODEL;

   return {
      primary: primaryModel,
      retry: retryModel,
   };
}

function truncateText(value: string | undefined, maxChars: number): string | undefined {
   const normalized = value?.replace(/\s+/g, " ").trim();
   if (!normalized) {
      return undefined;
   }

   if (normalized.length <= maxChars) {
      return normalized;
   }

   return `${normalized.slice(0, Math.max(0, maxChars - 3)).trimEnd()}...`;
}

function estimateRecipeComplexity(recipe: ParsedRecipe): number {
   const totalStepChars = recipe.steps.reduce((sum, step) => sum + step.instruction.length, 0);
   return recipe.ingredients.length + recipe.steps.length * 2 + Math.ceil(totalStepChars / 450);
}

export function resolveRecipeAwareTimeoutMs(baseTimeoutMs: number, recipe: ParsedRecipe): number {
   const complexity = estimateRecipeComplexity(recipe);
   if (complexity <= OPENAI_COMPLEXITY_TIMEOUT_THRESHOLD) {
      return baseTimeoutMs;
   }

   const extraMs =
      (complexity - OPENAI_COMPLEXITY_TIMEOUT_THRESHOLD) * OPENAI_COMPLEXITY_TIMEOUT_STEP_MS;

   return clampNumber(baseTimeoutMs + extraMs, OPENAI_MIN_TIMEOUT_MS, OPENAI_MAX_TIMEOUT_MS);
}

function buildOpenAiRecipePayload(recipe: ParsedRecipe, mode: AiRequestMode) {
   const descriptionLimit =
      mode === "compact_retry"
         ? OPENAI_DESCRIPTION_CHAR_LIMIT_COMPACT_RETRY
         : OPENAI_DESCRIPTION_CHAR_LIMIT_RICH;
   const stepLimit =
      mode === "compact_retry" ? OPENAI_STEP_CHAR_LIMIT_COMPACT_RETRY : OPENAI_STEP_CHAR_LIMIT_RICH;

   const title = truncateText(recipe.title, OPENAI_TITLE_CHAR_LIMIT) ?? recipe.title;
   const description = truncateText(recipe.description, descriptionLimit);
   const cuisineType = truncateText(recipe.cuisineType, 80);
   const ingredients = recipe.ingredients.map(ingredient => ({
      name: truncateText(ingredient.name, 120) ?? ingredient.name,
      quantity: ingredient.quantity,
      unit: ingredient.unit,
   }));
   const steps = recipe.steps.map((step, stepIndex) => ({
      stepIndex,
      instruction: truncateText(step.instruction, stepLimit) ?? step.instruction,
      ...(mode === "rich" ? { durationSeconds: step.durationSeconds ?? null } : {}),
   }));

   if (mode === "compact_retry") {
      return {
         mode,
         title,
         servings: recipe.servings,
         cookTimeMinutes: recipe.cookTimeMinutes,
         ingredients,
         steps,
         constraints: {
            priority: "stepNarratives",
            strictJson: true,
            keepOutputConcise: true,
         },
      };
   }

   return {
      mode,
      title,
      description,
      servings: recipe.servings,
      cookTimeMinutes: recipe.cookTimeMinutes,
      cuisineType,
      ingredients,
      steps,
   };
}

export function buildPassOneUserPayload(recipe: ParsedRecipe, mode: AiRequestMode) {
   return {
      ...buildOpenAiRecipePayload(recipe, mode),
      task: {
         name: "narrative_step_guidance",
         requirements: [
            "Emit one stepNarrative for each input step.",
            "Keep each checklist item actionable and short.",
            "assistantInstruction should feel like a live coach instruction.",
         ],
      },
   };
}

export function buildPassTwoUserPayload(
   recipe: ParsedRecipe,
   mode: AiRequestMode,
   passOne: OpenAiPassOneOutput,
) {
   return {
      ...buildOpenAiRecipePayload(recipe, mode),
      narrativeContext: {
         openingLine: passOne.openingLine,
         completionLine: passOne.completionLine,
         generatedStepCount: passOne.stepNarratives.length,
      },
      task: {
         name: "narrative_polish_and_nutrition",
         requirements: [
            "Keep title and description concise and premium in tone.",
            "nutritionNotes should be brief and practical.",
            "Use null numeric values when uncertain about nutrition totals.",
         ],
      },
   };
}

export function resolvePassOutputTokens(
   pass: "required" | "optional",
   mode: AiRequestMode,
): number {
   if (pass === "required") {
      return mode === "compact_retry"
         ? OPENAI_MAX_OUTPUT_TOKENS_PASS_ONE_COMPACT_RETRY
         : OPENAI_MAX_OUTPUT_TOKENS_PASS_ONE_RICH;
   }

   return mode === "compact_retry"
      ? OPENAI_MAX_OUTPUT_TOKENS_PASS_TWO_COMPACT_RETRY
      : OPENAI_MAX_OUTPUT_TOKENS_PASS_TWO_RICH;
}

export function resolveRepairOutputTokens(): number {
   return OPENAI_MAX_OUTPUT_TOKENS_REPAIR;
}
