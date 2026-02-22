import { Effect } from "effect";
import { describe, expect, it } from "vitest";

import { IngredientClassifier, IngredientClassifierLive } from "./ingredientClassifier";

function classifyIngredient(input: { name: string; quantity: string; unit?: string }) {
  return Effect.runPromise(
    Effect.flatMap(IngredientClassifier, (service) => service.classifyIngredient(input)).pipe(
      Effect.provide(IngredientClassifierLive)
    )
  );
}

function classifyIngredients(
  input: ReadonlyArray<{ name: string; quantity: string; unit?: string }>
) {
  return Effect.runPromise(
    Effect.flatMap(IngredientClassifier, (service) => service.classifyIngredients(input)).pipe(
      Effect.provide(IngredientClassifierLive)
    )
  );
}

describe("IngredientClassifierLive", () => {
  it("classifies catalog aliases into canonical ingredient metadata", async () => {
    const result = await classifyIngredient({
      name: "cherry tomatoes",
      quantity: "2",
    });

    expect(result.normalizedName).toBe("tomato");
    expect(result.section).toBe("produce");
    expect(result.iconKey).toBe("tomato");
    expect(result.classificationSource).toMatch(/exact|alias|token/);
    expect(result.classificationSource).not.toBe("fallback");
  });

  it("falls back to generic metadata for unknown ingredients", async () => {
    const result = await classifyIngredient({
      name: "mystery stardust",
      quantity: "1",
    });

    expect(result.section).toBe("uncategorized");
    expect(result.iconKey).toBe("other");
    expect(result.classificationSource).toBe("fallback");
    expect(result.classificationConfidence).toBeGreaterThan(0);
  });

  it("classifies ingredient arrays while preserving order and length", async () => {
    const inputs = [
      { name: "olive oil", quantity: "1", unit: "tbsp" },
      { name: "chicken breast", quantity: "2" },
      { name: "unknown leaf", quantity: "1" },
    ] as const;

    const results = await classifyIngredients(inputs);

    expect(results).toHaveLength(inputs.length);
    expect(results[0].normalizedName).toBeDefined();
    expect(results[1].section).toBeDefined();
    expect(results[2].classificationSource).toBe("fallback");
  });

  it("normalizes malformed bracket punctuation before classification", async () => {
    const result = await classifyIngredient({
      name: "paprika (, regular/sweet (or smoky))",
      quantity: "1",
      unit: "tsp",
    });

    expect(result.name).toBe("paprika regular/sweet (or smoky)");
  });
});
