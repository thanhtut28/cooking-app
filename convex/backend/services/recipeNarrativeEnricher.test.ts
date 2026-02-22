import { Effect } from "effect";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NoOutputGeneratedError } from "ai";

const { generateTextMock } = vi.hoisted(() => ({
  generateTextMock: vi.fn(),
}));

vi.mock("ai", async () => {
  const actual = await vi.importActual<typeof import("ai")>("ai");
  return {
    ...actual,
    generateText: generateTextMock,
  };
});

import {
  RecipeNarrativeEnricher,
  RecipeNarrativeEnricherLive,
} from "./recipeNarrativeEnricher";
import type { ParsedRecipe } from "../types";

function baseParsedRecipe(): ParsedRecipe {
  return {
    title: "Garlic Pasta",
    description: "Fast pantry pasta",
    ingredients: [
      { name: "spaghetti", quantity: "200", unit: "g", section: "pantry" },
      { name: "garlic", quantity: "4", unit: "cloves", section: "produce" },
      { name: "olive oil", quantity: "2", unit: "tbsp", section: "pantry" },
    ],
    steps: [
      { instruction: "Boil pasta for 10 minutes.", durationSeconds: 600 },
      { instruction: "Saute garlic in olive oil for 2 minutes.", durationSeconds: 120 },
      { instruction: "Toss pasta with garlic oil and serve." },
    ],
    cookTimeMinutes: 20,
    servings: 2,
    difficulty: "easy",
    sourceUrl: "https://example.com/pasta",
  };
}

async function runEnricher(recipe: ParsedRecipe) {
  return Effect.runPromise(
    Effect.flatMap(RecipeNarrativeEnricher, (service) => service.enrichParsedRecipe(recipe)).pipe(
      Effect.provide(RecipeNarrativeEnricherLive)
    )
  );
}

function passOneOutput() {
  return {
    openingLine: "Welcome back chef. We build flavor in calm layers.",
    completionLine: "Great finish. Taste once more, then plate confidently.",
    stepNarratives: [
      {
        stepIndex: 0,
        assistantInstruction: "Boil pasta steadily for 10 minutes.",
        mascotLine: "Keep the water lively but controlled.",
        checklistItems: [
          { id: "a", text: "Salt the water", xpEligible: true },
          { id: "b", text: "Stir pasta after adding", xpEligible: true },
        ],
        skillTip: "Heat Tip: Stable boiling keeps texture consistent.",
      },
      {
        stepIndex: 1,
        assistantInstruction: "Saute garlic gently until fragrant.",
        mascotLine: "Lower heat if the garlic colors too fast.",
        checklistItems: [{ id: "c", text: "Warm the oil", xpEligible: true }],
        skillTip: "Flavor Tip: Garlic should smell sweet, not bitter.",
      },
      {
        stepIndex: 2,
        assistantInstruction: "Toss everything and serve immediately.",
        mascotLine: "Final stir, then plate while glossy.",
        checklistItems: [{ id: "d", text: "Taste before plating", xpEligible: true }],
        skillTip: "Flavor Tip: Finish with salt only if needed.",
      },
    ],
  };
}

function passTwoOutput() {
  return {
    title: "Garlic Pasta Deluxe",
    description: "Silky garlic pasta with layered flavor.",
    nutritionNotes: [
      "Approx. 740 kcal for the full dish.",
      "Balanced carbs and fats for a satisfying meal.",
    ],
    nutritionTotals: {
      caloriesKcal: 740,
      proteinG: 22,
      carbsG: 98,
      fatG: 26,
      fiberG: 6,
      sugarG: 4,
      sodiumMg: 410,
    },
  };
}

function generateTextResult(output: unknown, modelId = "gpt-test") {
  return {
    output,
    response: {
      modelId,
      messages: [],
    },
  };
}

function generateTextPlainResult(text: string, modelId = "gpt-test") {
  return {
    text,
    response: {
      modelId,
      messages: [],
    },
    usage: {
      inputTokens: 10,
      outputTokens: 20,
      totalTokens: 30,
    },
  };
}

function modelIdForCall(callIndex: number) {
  const call = generateTextMock.mock.calls[callIndex]?.[0] as
    | { model?: { modelId?: string } }
    | undefined;
  return call?.model?.modelId;
}

function promptForCall(callIndex: number) {
  const call = generateTextMock.mock.calls[callIndex]?.[0] as
    | { prompt?: string }
    | undefined;
  return String(call?.prompt ?? "");
}

const ORIGINAL_OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ORIGINAL_OPENAI_RECIPE_MODEL = process.env.OPENAI_RECIPE_MODEL;
const ORIGINAL_OPENAI_RECIPE_MODEL_PRIMARY = process.env.OPENAI_RECIPE_MODEL_PRIMARY;
const ORIGINAL_OPENAI_RECIPE_MODEL_RETRY = process.env.OPENAI_RECIPE_MODEL_RETRY;
const ORIGINAL_OPENAI_RECIPE_TIMEOUT_MS = process.env.OPENAI_RECIPE_TIMEOUT_MS;
const ORIGINAL_OPENAI_RECIPE_REPAIR_PASS_ENABLED =
  process.env.OPENAI_RECIPE_REPAIR_PASS_ENABLED;
const ORIGINAL_OPENAI_RECIPE_REPAIR_MAX_ATTEMPTS =
  process.env.OPENAI_RECIPE_REPAIR_MAX_ATTEMPTS;
const ORIGINAL_OPENAI_REDACTED_PREVIEW_CHARS = process.env.OPENAI_REDACTED_PREVIEW_CHARS;

function restoreEnvValue(key: string, value: string | undefined) {
  if (value === undefined) {
    delete process.env[key];
    return;
  }
  process.env[key] = value;
}

beforeEach(() => {
  generateTextMock.mockReset();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  process.env.OPENAI_RECIPE_REPAIR_PASS_ENABLED = "false";
  process.env.OPENAI_RECIPE_REPAIR_MAX_ATTEMPTS = "1";
});

afterEach(() => {
  restoreEnvValue("OPENAI_API_KEY", ORIGINAL_OPENAI_API_KEY);
  restoreEnvValue("OPENAI_RECIPE_MODEL", ORIGINAL_OPENAI_RECIPE_MODEL);
  restoreEnvValue("OPENAI_RECIPE_MODEL_PRIMARY", ORIGINAL_OPENAI_RECIPE_MODEL_PRIMARY);
  restoreEnvValue("OPENAI_RECIPE_MODEL_RETRY", ORIGINAL_OPENAI_RECIPE_MODEL_RETRY);
  restoreEnvValue("OPENAI_RECIPE_TIMEOUT_MS", ORIGINAL_OPENAI_RECIPE_TIMEOUT_MS);
  restoreEnvValue(
    "OPENAI_RECIPE_REPAIR_PASS_ENABLED",
    ORIGINAL_OPENAI_RECIPE_REPAIR_PASS_ENABLED
  );
  restoreEnvValue(
    "OPENAI_RECIPE_REPAIR_MAX_ATTEMPTS",
    ORIGINAL_OPENAI_RECIPE_REPAIR_MAX_ATTEMPTS
  );
  restoreEnvValue(
    "OPENAI_REDACTED_PREVIEW_CHARS",
    ORIGINAL_OPENAI_REDACTED_PREVIEW_CHARS
  );
  vi.restoreAllMocks();
});

describe("RecipeNarrativeEnricherLive", () => {
  it("falls back to heuristic enrichment when OpenAI key is missing", async () => {
    delete process.env.OPENAI_API_KEY;

    const enriched = await runEnricher(baseParsedRecipe());

    expect(enriched.enrichment?.provider).toBe("heuristic");
    expect(enriched.enrichment?.warnings.length).toBeGreaterThan(0);
    expect(enriched.narrativeContent?.stepNarratives).toHaveLength(3);
    expect(generateTextMock).not.toHaveBeenCalled();
  });

  it("uses two-pass OpenAI structured outputs when both passes succeed", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL = "gpt-test";

    generateTextMock
      .mockResolvedValueOnce(generateTextResult(passOneOutput(), "gpt-pass-one"))
      .mockResolvedValueOnce(generateTextResult(passTwoOutput(), "gpt-pass-two"));

    const enriched = await runEnricher(baseParsedRecipe());

    expect(generateTextMock).toHaveBeenCalledTimes(2);
    expect(enriched.enrichment?.provider).toBe("openai");
    expect(enriched.enrichment?.model).toBe("gpt-pass-two");
    expect(enriched.title).toBe("Garlic Pasta Deluxe");
    expect(enriched.steps[0]?.instruction).toContain("Boil pasta steadily");
    expect(enriched.narrativeContent?.openingLine).toContain("Welcome back chef");
    expect(enriched.narrativeContent?.stepNarratives[0]?.checklistItems).toHaveLength(2);
    expect(enriched.nutrition?.estimationSource).toBe("ai");
    expect(enriched.enrichment?.warnings).toEqual([]);
  });

  it("retries pass one with compact retry mode after invalid_json-like failure", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL_PRIMARY = "gpt-test-primary";
    process.env.OPENAI_RECIPE_MODEL_RETRY = "gpt-test-retry";

    generateTextMock
      .mockRejectedValueOnce(new Error("Unterminated string in JSON at position 5001"))
      .mockResolvedValueOnce(generateTextResult(passOneOutput(), "gpt-test-retry"))
      .mockResolvedValueOnce(generateTextResult(passTwoOutput(), "gpt-test-primary"));

    const enriched = await runEnricher(baseParsedRecipe());

    expect(generateTextMock).toHaveBeenCalledTimes(3);
    expect(promptForCall(0)).toContain('"mode":"rich"');
    expect(promptForCall(1)).toContain('"mode":"compact_retry"');
    expect(modelIdForCall(0)).toBe("gpt-test-primary");
    expect(modelIdForCall(1)).toBe("gpt-test-retry");
    expect(enriched.enrichment?.provider).toBe("openai");
    expect(enriched.enrichment?.warnings).toEqual([]);
  });

  it("treats AI SDK NoOutputGeneratedError as retriable for required pass", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL_PRIMARY = "gpt-test-primary";
    process.env.OPENAI_RECIPE_MODEL_RETRY = "gpt-test-retry";

    const noOutputError = new NoOutputGeneratedError({
      message: "No output generated.",
    });

    generateTextMock
      .mockRejectedValueOnce(noOutputError)
      .mockResolvedValueOnce(generateTextResult(passOneOutput(), "gpt-pass-retry"))
      .mockResolvedValueOnce(generateTextResult(passTwoOutput(), "gpt-pass-two"));

    const enriched = await runEnricher(baseParsedRecipe());
    const warnCalls = (
      console.warn as unknown as { mock: { calls: Array<[string, Record<string, unknown>]> } }
    ).mock.calls;
    const firstAttemptLog = warnCalls.find(
      ([event, payload]) =>
        event === "recipe.enrichment.attempt.failed" &&
        payload.pass === "narrative_required" &&
        payload.attempt === 1
    );

    expect(generateTextMock).toHaveBeenCalledTimes(3);
    expect(enriched.enrichment?.provider).toBe("openai");
    expect(firstAttemptLog?.[1].errorKind).toBe("no_output");
    expect(String(firstAttemptLog?.[1].sdkErrorName ?? "")).toContain(
      "NoOutputGeneratedError"
    );
  });

  it("uses OPENAI_RECIPE_MODEL for all attempts when primary/retry vars are not set", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL = "gpt-legacy";
    delete process.env.OPENAI_RECIPE_MODEL_PRIMARY;
    delete process.env.OPENAI_RECIPE_MODEL_RETRY;

    generateTextMock
      .mockRejectedValueOnce(new Error("Unterminated string in JSON at position 19"))
      .mockResolvedValueOnce(generateTextResult(passOneOutput(), "gpt-legacy"))
      .mockResolvedValueOnce(generateTextResult(passTwoOutput(), "gpt-legacy"));

    const enriched = await runEnricher(baseParsedRecipe());

    expect(enriched.enrichment?.provider).toBe("openai");
    expect(modelIdForCall(0)).toBe("gpt-legacy");
    expect(modelIdForCall(1)).toBe("gpt-legacy");
    expect(modelIdForCall(2)).toBe("gpt-legacy");
  });

  it("keeps OpenAI narrative when optional pass fails and records a degraded warning", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL = "gpt-test";

    generateTextMock
      .mockResolvedValueOnce(generateTextResult(passOneOutput(), "gpt-pass-one"))
      .mockRejectedValueOnce(new Error("schema validation failed for optional pass"))
      .mockRejectedValueOnce(new Error("schema validation failed for optional pass"));

    const enriched = await runEnricher(baseParsedRecipe());

    expect(generateTextMock).toHaveBeenCalledTimes(3);
    expect(enriched.enrichment?.provider).toBe("openai");
    expect(enriched.narrativeContent?.stepNarratives).toHaveLength(3);
    expect(enriched.nutrition?.estimationSource).not.toBe("ai");
    expect(enriched.enrichment?.warnings.join(" ")).toContain("AI polish enrichment degraded");
  });

  it("falls back after two malformed structured-output attempts on required pass", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL = "gpt-test";

    generateTextMock
      .mockRejectedValueOnce(new Error("Unterminated string in JSON at position 5812"))
      .mockRejectedValueOnce(new Error("Unterminated string in JSON at position 3659"));

    const enriched = await runEnricher(baseParsedRecipe());

    expect(generateTextMock).toHaveBeenCalledTimes(2);
    expect(enriched.enrichment?.provider).toBe("heuristic");
    expect(enriched.enrichment?.warnings.join(" ")).toContain("[invalid_json]");
    expect(enriched.enrichment?.warnings.join(" ")).toContain("2 structured attempt(s)");
    expect(enriched.enrichment?.warnings.join(" ")).toContain("0 repair attempt(s)");
  });

  it("uses repair pass when required structured attempts fail and recovers narrative", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL_PRIMARY = "gpt-pass-primary";
    process.env.OPENAI_RECIPE_MODEL_RETRY = "gpt-pass-retry";
    process.env.OPENAI_RECIPE_REPAIR_PASS_ENABLED = "true";
    process.env.OPENAI_RECIPE_REPAIR_MAX_ATTEMPTS = "1";

    const noOutputError = new NoOutputGeneratedError({
      message: "No output generated.",
    });

    generateTextMock
      .mockRejectedValueOnce(noOutputError)
      .mockRejectedValueOnce(
        new Error("No object generated: response did not match schema.")
      )
      .mockResolvedValueOnce(
        generateTextPlainResult(JSON.stringify(passOneOutput()), "gpt-repair")
      )
      .mockResolvedValueOnce(generateTextResult(passTwoOutput(), "gpt-pass-two"));

    const enriched = await runEnricher(baseParsedRecipe());
    const warnCalls = (
      console.warn as unknown as { mock: { calls: Array<[string, Record<string, unknown>]> } }
    ).mock.calls;
    const recoveryLog = warnCalls.find(
      ([event, payload]) =>
        event === "recipe.enrichment.attempt.recovery" &&
        payload.pass === "narrative_required"
    );

    expect(generateTextMock).toHaveBeenCalledTimes(4);
    expect(enriched.enrichment?.provider).toBe("openai");
    expect(enriched.narrativeContent?.stepNarratives).toHaveLength(3);
    expect(recoveryLog?.[1].mode).toBe("json_repair");
  });

  it("falls back with timeout_abort reason after two aborted attempts", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL = "gpt-test";
    process.env.OPENAI_RECIPE_TIMEOUT_MS = "25000";

    const abortError = Object.assign(new Error("This operation was aborted"), {
      name: "AbortError",
    });

    generateTextMock.mockRejectedValueOnce(abortError).mockRejectedValueOnce(abortError);

    const enriched = await runEnricher(baseParsedRecipe());

    expect(generateTextMock).toHaveBeenCalledTimes(2);
    expect(enriched.enrichment?.provider).toBe("heuristic");
    expect(enriched.enrichment?.warnings.join(" ")).toContain("[timeout_abort]");
    expect(enriched.enrichment?.warnings.join(" ")).toContain("25000ms");
  });

  it("increases timeout for complex recipes to reduce abort fallback", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_RECIPE_MODEL = "gpt-test";
    process.env.OPENAI_RECIPE_TIMEOUT_MS = "25000";

    const complexRecipe: ParsedRecipe = {
      ...baseParsedRecipe(),
      ingredients: Array.from({ length: 30 }, (_, index) => ({
        name: `ingredient ${index + 1}`,
        quantity: "1",
      })),
      steps: Array.from({ length: 24 }, (_, index) => ({
        instruction:
          `Step ${index + 1}: Keep stirring and layering flavor until aromatic and balanced. ` +
          "Maintain gentle heat and avoid scorching while the sauce reduces.",
      })),
    };

    const abortError = Object.assign(new Error("This operation was aborted"), {
      name: "AbortError",
    });

    generateTextMock.mockRejectedValueOnce(abortError).mockRejectedValueOnce(abortError);

    const enriched = await runEnricher(complexRecipe);
    const warnings = enriched.enrichment?.warnings.join(" ") ?? "";
    const timeoutMatch = warnings.match(/after (\d+)ms/);

    expect(timeoutMatch).not.toBeNull();
    expect(Number.parseInt(timeoutMatch?.[1] ?? "0", 10)).toBeGreaterThan(25000);
  });

  it("normalizes importOriginal ingredient names when provided", async () => {
    delete process.env.OPENAI_API_KEY;

    const enriched = await runEnricher({
      ...baseParsedRecipe(),
      importOriginal: {
        title: "Garlic Pasta",
        description: "Fast pantry pasta",
        ingredients: [
          { name: "1 tsp paprika (, regular/sweet (or smoky))", quantity: "1", unit: "tsp" },
          { name: "1/2 tsp garlic powder ((or more galic))", quantity: "1/2", unit: "tsp" },
        ],
        steps: baseParsedRecipe().steps,
      },
    });

    expect(enriched.importOriginal?.ingredients[0]?.name).toBe(
      "1 tsp paprika regular/sweet (or smoky)"
    );
    expect(enriched.importOriginal?.ingredients[1]?.name).toBe(
      "1/2 tsp garlic powder (or more galic)"
    );
  });
});
