import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";

import { RepositoryError, UrlFetchError } from "../errors";
import {
  ensureRecipeNutritionProgram,
  importRecipeFromUrlProgram,
  saveRecipeProgram,
  updateRecipePreferredServingsProgram,
} from "./recipes";
import { IngredientClassifier } from "../services/ingredientClassifier";
import { NutritionEstimator } from "../services/nutritionEstimator";
import { RecipeNarrativeEnricher } from "../services/recipeNarrativeEnricher";
import { RecipeParser } from "../services/recipeParser";
import { RecipeReadRepository } from "../services/recipeReadRepository";
import { RecipeWriteRepository } from "../services/recipeWriteRepository";
import { UrlFetcher } from "../services/urlFetcher";
import { asId, createMockLogger } from "../../test/helpers";
import type { Doc } from "../../_generated/dataModel";
import type { NutritionEstimate, RecipeIngredient, SaveRecipeInput } from "../types";

function runWithLayer<A, E, R>(
  program: Effect.Effect<A, E, R>,
  layer: Layer.Layer<R>
) {
  return Effect.runPromise(program.pipe(Effect.either, Effect.provide(layer)));
}

function baseSaveInput(): SaveRecipeInput {
  return {
    title: "Pasta",
    description: "Weeknight pasta",
    ingredients: [{ name: "olive oil", quantity: "1", unit: "tbsp" }],
    steps: [{ instruction: "Cook pasta." }],
    cookTimeMinutes: 20,
    servings: 2,
    difficulty: "easy",
    sourceUrl: "https://example.com",
  };
}

function makeRecipeDoc(overrides: Partial<Doc<"recipes">> = {}): Doc<"recipes"> {
  return {
    _id: asId<"recipes">("recipes:default"),
    _creationTime: 1,
    title: "Base Recipe",
    ingredients: [{ name: "water", quantity: "1" }],
    steps: [{ instruction: "Boil water." }],
    cookTimeMinutes: 10,
    servings: 2,
    difficulty: "easy",
    source: "imported",
    createdBy: asId<"users">("users:default"),
    ...overrides,
  };
}

describe("recipe programs", () => {
  it("importRecipeFromUrlProgram fetches, parses, classifies, and logs success", async () => {
    const logger = createMockLogger();
    const stageUpdates: string[] = [];
    const fetchHtml = vi.fn(() => Effect.succeed("<html>recipe</html>"));
    const parseFromHtml = vi.fn(() =>
      Effect.succeed({
        title: "Tomato Pasta",
        description: "Simple pasta",
        ingredients: [{ name: "tomato", quantity: "2" }],
        steps: [{ instruction: "Boil water" }],
        cookTimeMinutes: 15,
        servings: 2,
        difficulty: "easy" as const,
        sourceUrl: "",
      })
    );
    const enrichedIngredients: Array<RecipeIngredient> = [
      {
        name: "tomato",
        quantity: "2",
        normalizedName: "tomato",
        iconKey: "tomato",
        section: "produce" as const,
        classificationSource: "exact" as const,
        classificationConfidence: 0.99,
      },
    ];
    const classifyIngredients = vi.fn(
      (_ingredients: ReadonlyArray<RecipeIngredient>) => Effect.succeed(enrichedIngredients)
    );
    const classifyIngredient = vi.fn((ingredient: RecipeIngredient) =>
      Effect.succeed(ingredient)
    );
    const enrichParsedRecipe = vi.fn((recipe: any) => Effect.succeed(recipe));

    const layer = Layer.merge(
      Layer.merge(logger.layer, Layer.succeed(UrlFetcher, { fetchHtml })),
      Layer.merge(
        Layer.merge(
          Layer.succeed(RecipeParser, { parseFromHtml }),
          Layer.succeed(IngredientClassifier, {
            classifyIngredient,
            classifyIngredients,
          })
        ),
        Layer.succeed(RecipeNarrativeEnricher, { enrichParsedRecipe })
      )
    );

    const result = await runWithLayer(
      importRecipeFromUrlProgram("https://example.com/recipe", {
        onStageUpdate: (update) => {
          stageUpdates.push(`${update.stage}:${update.status}`);
        },
      }),
      layer
    );

    expect(result._tag).toBe("Right");
    if (result._tag === "Right") {
      expect(result.right.ingredients).toEqual(enrichedIngredients);
    }
    expect(fetchHtml).toHaveBeenCalledWith("https://example.com/recipe");
    expect(parseFromHtml).toHaveBeenCalledWith(
      "<html>recipe</html>",
      "https://example.com/recipe"
    );
    expect(classifyIngredients).toHaveBeenCalledWith([{ name: "tomato", quantity: "2" }]);
    expect(enrichParsedRecipe).toHaveBeenCalled();
    expect(stageUpdates).toEqual([
      "fetch_html:running",
      "fetch_html:completed",
      "parse_recipe:running",
      "parse_recipe:completed",
      "classify_ingredients:running",
      "classify_ingredients:completed",
      "enrich_narrative:running",
      "enrich_narrative:completed",
      "finalize:running",
      "finalize:completed",
    ]);
    expect(logger.calls.some((call) => call.message === "recipe.import.started")).toBe(true);
    expect(logger.calls.some((call) => call.message === "recipe.import.succeeded")).toBe(true);
  });

  it("importRecipeFromUrlProgram logs failures and returns the original error", async () => {
    const logger = createMockLogger();
    const failure = new UrlFetchError({
      url: "https://example.com/bad",
      reason: "timeout",
    });

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(UrlFetcher, {
          fetchHtml: vi.fn(() => Effect.fail(failure)),
        })
      ),
      Layer.merge(
        Layer.succeed(RecipeParser, {
          parseFromHtml: vi.fn(),
        }),
        Layer.merge(
          Layer.succeed(IngredientClassifier, {
            classifyIngredient: vi.fn((ingredient: RecipeIngredient) =>
              Effect.succeed(ingredient)
            ),
            classifyIngredients: vi.fn(
              (ingredients: ReadonlyArray<RecipeIngredient>) =>
                Effect.succeed(Array.from(ingredients))
            ),
          }),
          Layer.succeed(RecipeNarrativeEnricher, {
            enrichParsedRecipe: vi.fn((recipe: any) => Effect.succeed(recipe)),
          })
        )
      )
    );

    const result = await runWithLayer(importRecipeFromUrlProgram("https://example.com/bad"), layer);

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left).toBe(failure);
    }
    expect(logger.calls.some((call) => call.message === "recipe.import.failed")).toBe(true);
  });

  it("saveRecipeProgram enriches ingredients before persisting", async () => {
    const logger = createMockLogger();
    const createdBy = asId<"users">("users:1");
    const savedId = asId<"recipes">("recipes:1");
    const saveImported = vi.fn(() => Effect.succeed(savedId));
    const classifyIngredients = vi.fn(
      (ingredients: ReadonlyArray<RecipeIngredient>) =>
        Effect.succeed(Array.from(ingredients))
    );
    const input = baseSaveInput();

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(RecipeWriteRepository, {
          saveImported,
          patchPreferredServings: vi.fn(),
          patchNutrition: vi.fn(),
        })
      ),
      Layer.succeed(IngredientClassifier, {
        classifyIngredient: vi.fn((ingredient: RecipeIngredient) =>
          Effect.succeed(ingredient)
        ),
        classifyIngredients,
      })
    );

    const result = await runWithLayer(saveRecipeProgram(input, createdBy), layer);

    expect(result._tag).toBe("Right");
    if (result._tag === "Right") {
      expect(result.right).toBe(savedId);
    }
    expect(classifyIngredients).toHaveBeenCalledWith(input.ingredients);
    expect(saveImported).toHaveBeenCalledWith(
      expect.objectContaining({
        title: input.title,
        ingredients: input.ingredients,
      }),
      createdBy
    );
    expect(logger.calls.some((call) => call.message === "recipe.save.succeeded")).toBe(true);
  });

  it("saveRecipeProgram logs repository failures", async () => {
    const logger = createMockLogger();
    const failure = new RepositoryError({
      operation: "recipes.saveImported",
      reason: "write failed",
    });

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(RecipeWriteRepository, {
          saveImported: vi.fn(() => Effect.fail(failure)),
          patchPreferredServings: vi.fn(),
          patchNutrition: vi.fn(),
        })
      ),
      Layer.succeed(IngredientClassifier, {
        classifyIngredient: vi.fn((ingredient: RecipeIngredient) =>
          Effect.succeed(ingredient)
        ),
        classifyIngredients: vi.fn(
          (ingredients: ReadonlyArray<RecipeIngredient>) =>
            Effect.succeed(Array.from(ingredients))
        ),
      })
    );

    const result = await runWithLayer(
      saveRecipeProgram(baseSaveInput(), asId<"users">("users:1")),
      layer
    );

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left).toBe(failure);
    }
    expect(logger.calls.some((call) => call.message === "recipe.save.failed")).toBe(true);
  });

  it("ensureRecipeNutritionProgram returns RepositoryError when recipe is missing", async () => {
    const logger = createMockLogger();
    const patchNutrition = vi.fn();
    const estimateForRecipe = vi.fn();
    const recipeId = asId<"recipes">("recipes:missing");

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(RecipeReadRepository, {
          getById: vi.fn(() => Effect.succeed(null)),
          listByUser: vi.fn(),
        })
      ),
      Layer.merge(
        Layer.succeed(RecipeWriteRepository, {
          saveImported: vi.fn(),
          patchPreferredServings: vi.fn(),
          patchNutrition,
        }),
        Layer.succeed(NutritionEstimator, { estimateForRecipe })
      )
    );

    const result = await runWithLayer(ensureRecipeNutritionProgram(recipeId), layer);

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left._tag).toBe("RepositoryError");
      expect(result.left.operation).toBe("recipes.ensureNutrition");
    }
    expect(patchNutrition).not.toHaveBeenCalled();
    expect(estimateForRecipe).not.toHaveBeenCalled();
    expect(logger.calls.some((call) => call.message === "recipe.nutrition.failed")).toBe(true);
  });

  it("ensureRecipeNutritionProgram returns cached nutrition without patching", async () => {
    const logger = createMockLogger();
    const recipeId = asId<"recipes">("recipes:1");
    const cachedNutrition: NutritionEstimate = {
      basis: "per_recipe" as const,
      totals: {
        caloriesKcal: 500,
        proteinG: 20,
        carbsG: 40,
        fatG: 20,
        fiberG: 3,
        sugarG: 5,
        sodiumMg: 450,
      },
      confidence: 0.9,
      confidenceLabel: "high" as const,
      estimationSource: "heuristic" as const,
      computedAt: 123,
    };
    const patchNutrition = vi.fn();
    const estimateForRecipe = vi.fn();

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(RecipeReadRepository, {
          getById: vi.fn(() =>
            Effect.succeed(
              makeRecipeDoc({
                _id: recipeId,
                createdBy: asId<"users">("users:1"),
                ingredients: [{ name: "egg", quantity: "2" }],
                nutrition: cachedNutrition,
              })
            )
          ),
          listByUser: vi.fn(),
        })
      ),
      Layer.merge(
        Layer.succeed(RecipeWriteRepository, {
          saveImported: vi.fn(),
          patchPreferredServings: vi.fn(),
          patchNutrition,
        }),
        Layer.succeed(NutritionEstimator, { estimateForRecipe })
      )
    );

    const result = await runWithLayer(ensureRecipeNutritionProgram(recipeId), layer);

    expect(result._tag).toBe("Right");
    if (result._tag === "Right") {
      expect(result.right).toEqual(cachedNutrition);
    }
    expect(estimateForRecipe).not.toHaveBeenCalled();
    expect(patchNutrition).not.toHaveBeenCalled();
    expect(logger.calls.some((call) => call.message === "recipe.nutrition.cached")).toBe(true);
  });

  it("ensureRecipeNutritionProgram computes and persists nutrition when missing", async () => {
    const logger = createMockLogger();
    const recipeId = asId<"recipes">("recipes:2");
    const recipe = makeRecipeDoc({
      _id: recipeId,
      createdBy: asId<"users">("users:2"),
      ingredients: [{ name: "olive oil", quantity: "1", unit: "tbsp" }],
    });
    const nutrition: NutritionEstimate = {
      basis: "per_recipe" as const,
      totals: {
        caloriesKcal: 124,
        proteinG: 0,
        carbsG: 0,
        fatG: 14,
        fiberG: 0,
        sugarG: 0,
        sodiumMg: 0,
      },
      confidence: 0.98,
      confidenceLabel: "high" as const,
      estimationSource: "heuristic" as const,
      computedAt: 456,
    };
    const estimateForRecipe = vi.fn(() => Effect.succeed(nutrition));
    const patchNutrition = vi.fn(() => Effect.succeed(undefined));

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(RecipeReadRepository, {
          getById: vi.fn(() => Effect.succeed(recipe)),
          listByUser: vi.fn(),
        })
      ),
      Layer.merge(
        Layer.succeed(RecipeWriteRepository, {
          saveImported: vi.fn(),
          patchPreferredServings: vi.fn(),
          patchNutrition,
        }),
        Layer.succeed(NutritionEstimator, { estimateForRecipe })
      )
    );

    const result = await runWithLayer(ensureRecipeNutritionProgram(recipeId), layer);

    expect(result._tag).toBe("Right");
    if (result._tag === "Right") {
      expect(result.right).toEqual(nutrition);
    }
    expect(estimateForRecipe).toHaveBeenCalledWith({
      ingredients: recipe.ingredients,
    });
    expect(patchNutrition).toHaveBeenCalledWith(recipeId, nutrition);
    expect(logger.calls.some((call) => call.message === "recipe.nutrition.computed")).toBe(true);
  });

  it("updateRecipePreferredServingsProgram rejects values outside 1..20", async () => {
    const logger = createMockLogger();
    const recipeId = asId<"recipes">("recipes:1");
    const patchPreferredServings = vi.fn();

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(RecipeReadRepository, {
          getById: vi.fn(() =>
            Effect.succeed(
              makeRecipeDoc({
                _id: recipeId,
                servings: 4,
                createdBy: asId<"users">("users:3"),
              })
            )
          ),
          listByUser: vi.fn(),
        })
      ),
      Layer.succeed(RecipeWriteRepository, {
        saveImported: vi.fn(),
        patchPreferredServings,
        patchNutrition: vi.fn(),
      })
    );

    const result = await runWithLayer(updateRecipePreferredServingsProgram(recipeId, 25), layer);

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left._tag).toBe("RepositoryError");
      expect(result.left.reason).toContain("between 1 and 20");
    }
    expect(patchPreferredServings).not.toHaveBeenCalled();
    expect(logger.calls.some((call) => call.message === "recipe.preferredServings.failed")).toBe(
      true
    );
  });

  it("updateRecipePreferredServingsProgram fails if recipe disappears after patch", async () => {
    const logger = createMockLogger();
    const recipeId = asId<"recipes">("recipes:2");
    const getById = vi
      .fn()
      .mockImplementationOnce(() =>
        Effect.succeed(
          makeRecipeDoc({
            _id: recipeId,
            servings: 4,
            createdBy: asId<"users">("users:4"),
          })
        )
      )
      .mockImplementationOnce(() => Effect.succeed(null));
    const patchPreferredServings = vi.fn(() => Effect.succeed(undefined));

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(RecipeReadRepository, {
          getById,
          listByUser: vi.fn(),
        })
      ),
      Layer.succeed(RecipeWriteRepository, {
        saveImported: vi.fn(),
        patchPreferredServings,
        patchNutrition: vi.fn(),
      })
    );

    const result = await runWithLayer(updateRecipePreferredServingsProgram(recipeId, 5), layer);

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left._tag).toBe("RepositoryError");
      expect(result.left.reason).toBe("Recipe missing after update");
    }
    expect(patchPreferredServings).toHaveBeenCalledWith(recipeId, 5);
  });

  it("updateRecipePreferredServingsProgram patches rounded value and returns updated recipe", async () => {
    const logger = createMockLogger();
    const recipeId = asId<"recipes">("recipes:3");
    const existingRecipe = makeRecipeDoc({
      _id: recipeId,
      servings: 2,
      preferredServings: undefined,
      createdBy: asId<"users">("users:5"),
    });
    const updatedRecipe = makeRecipeDoc({
      _id: recipeId,
      servings: 2,
      preferredServings: 5,
      createdBy: asId<"users">("users:5"),
    });
    const getById = vi
      .fn()
      .mockImplementationOnce(() => Effect.succeed(existingRecipe))
      .mockImplementationOnce(() => Effect.succeed(updatedRecipe));
    const patchPreferredServings = vi.fn(() => Effect.succeed(undefined));

    const layer = Layer.merge(
      Layer.merge(
        logger.layer,
        Layer.succeed(RecipeReadRepository, {
          getById,
          listByUser: vi.fn(),
        })
      ),
      Layer.succeed(RecipeWriteRepository, {
        saveImported: vi.fn(),
        patchPreferredServings,
        patchNutrition: vi.fn(),
      })
    );

    const result = await runWithLayer(updateRecipePreferredServingsProgram(recipeId, 4.7), layer);

    expect(result._tag).toBe("Right");
    if (result._tag === "Right") {
      expect(result.right).toEqual(updatedRecipe);
    }
    expect(patchPreferredServings).toHaveBeenCalledWith(recipeId, 5);
    expect(
      logger.calls.some((call) => call.message === "recipe.preferredServings.updated")
    ).toBe(true);
  });
});
