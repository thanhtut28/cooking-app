import { Effect } from "effect";
import { describe, expect, it } from "vitest";

import {
  NutritionEstimator,
  NutritionEstimatorLive,
  estimateRecipeNutrition,
} from "./nutritionEstimator";

describe("estimateRecipeNutrition", () => {
  it("returns a stable fallback result for empty ingredient lists", () => {
    const result = estimateRecipeNutrition({ ingredients: [] });

    expect(result.basis).toBe("per_recipe");
    expect(result.estimationSource).toBe("heuristic");
    expect(result.confidence).toBe(0.35);
    expect(result.confidenceLabel).toBe("low");
    expect(result.totals).toEqual({
      caloriesKcal: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 0,
    });
  });

  it("rounds totals deterministically for known unit conversions", () => {
    const result = estimateRecipeNutrition({
      ingredients: [{ name: "olive oil", quantity: "1", unit: "tbsp" }],
    });

    expect(result.totals).toEqual({
      caloriesKcal: 133,
      proteinG: 0,
      carbsG: 0,
      fatG: 15,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 0,
    });
  });

  it("parses mixed fractions in ingredient quantities", () => {
    const result = estimateRecipeNutrition({
      ingredients: [{ name: "olive oil", quantity: "1 1/2", unit: "tbsp" }],
    });

    expect(result.totals).toEqual({
      caloriesKcal: 199,
      proteinG: 0,
      carbsG: 0,
      fatG: 22.5,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 0,
    });
  });

  it("assigns high confidence for direct profile + quantity + known unit", () => {
    const result = estimateRecipeNutrition({
      ingredients: [{ name: "olive oil", quantity: "1", unit: "tbsp" }],
    });

    expect(result.confidenceLabel).toBe("high");
    expect(result.confidence).toBeGreaterThanOrEqual(0.75);
  });

  it("assigns medium confidence when profile matches but quantity context is weak", () => {
    const result = estimateRecipeNutrition({
      ingredients: [{ name: "olive oil", quantity: "" }],
    });

    expect(result.confidenceLabel).toBe("medium");
    expect(result.confidence).toBeGreaterThanOrEqual(0.5);
    expect(result.confidence).toBeLessThan(0.75);
  });

  it("assigns low confidence for unknown ingredients without section hints", () => {
    const result = estimateRecipeNutrition({
      ingredients: [{ name: "mystery powder", quantity: "" }],
    });

    expect(result.confidenceLabel).toBe("low");
    expect(result.confidence).toBeLessThan(0.5);
  });
});

describe("NutritionEstimatorLive", () => {
  it("provides estimateForRecipe via Effect layer", async () => {
    const estimate = await Effect.runPromise(
      Effect.flatMap(NutritionEstimator, (service) =>
        service.estimateForRecipe({
          ingredients: [{ name: "egg", quantity: "2" }],
        })
      ).pipe(Effect.provide(NutritionEstimatorLive))
    );

    expect(estimate.estimationSource).toBe("heuristic");
    expect(estimate.basis).toBe("per_recipe");
    expect(estimate.totals.caloriesKcal).toBeGreaterThan(0);
  });
});
