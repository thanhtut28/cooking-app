import { Effect } from "effect";

import {
  InvalidUrlError,
  RecipeParseError,
  RepositoryError,
  UrlFetchError,
} from "../errors";
import { IngredientClassifier } from "../services/ingredientClassifier";
import { AppLogger } from "../services/logger";
import {
  NUTRITION_ESTIMATE_VERSION,
  NutritionEstimator,
} from "../services/nutritionEstimator";
import { RecipeParser } from "../services/recipeParser";
import { RecipeReadRepository } from "../services/recipeReadRepository";
import { RecipeWriteRepository } from "../services/recipeWriteRepository";
import { UrlFetcher } from "../services/urlFetcher";
import type { NutritionEstimate, SaveRecipeInput } from "../types";
import type { Doc, Id } from "../../_generated/dataModel";

export function importRecipeFromUrlProgram(url: string) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const fetcher = yield* UrlFetcher;
    const parser = yield* RecipeParser;
    const ingredientClassifier = yield* IngredientClassifier;

    yield* logger.info("recipe.import.started", { url });

    const html = yield* fetcher.fetchHtml(url);
    const parsedRecipe = yield* parser.parseFromHtml(html, url);
    const enrichedIngredients = yield* ingredientClassifier.classifyIngredients(
      parsedRecipe.ingredients
    );
    const enrichedRecipe = { ...parsedRecipe, ingredients: enrichedIngredients };

    yield* logger.info("recipe.import.succeeded", {
      url,
      durationMs: Date.now() - startedAt,
      ingredientCount: enrichedRecipe.ingredients.length,
      stepCount: enrichedRecipe.steps.length,
    });

    return enrichedRecipe;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("recipe.import.failed", {
          url,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export function getRecipeProgram(recipeId: Id<"recipes">) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const repository = yield* RecipeReadRepository;

    const recipe = yield* repository.getById(recipeId);

    yield* logger.info("recipe.get.succeeded", {
      recipeId,
      durationMs: Date.now() - startedAt,
      found: recipe !== null,
    });

    return recipe;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("recipe.get.failed", {
          recipeId,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export function listUserRecipesProgram(userId: Id<"users">) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const repository = yield* RecipeReadRepository;

    const recipes = yield* repository.listByUser(userId);

    yield* logger.info("recipe.list.succeeded", {
      userId,
      durationMs: Date.now() - startedAt,
      count: recipes.length,
    });

    return recipes;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("recipe.list.failed", {
          userId,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export function saveRecipeProgram(input: SaveRecipeInput, createdBy: Id<"users">) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const repository = yield* RecipeWriteRepository;
    const ingredientClassifier = yield* IngredientClassifier;

    const enrichedIngredients = yield* ingredientClassifier.classifyIngredients(
      input.ingredients
    );

    const recipeId = yield* repository.saveImported(
      {
        ...input,
        ingredients: enrichedIngredients,
      },
      createdBy
    );

    yield* logger.info("recipe.save.succeeded", {
      createdBy,
      recipeId,
      durationMs: Date.now() - startedAt,
    });

    return recipeId;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("recipe.save.failed", {
          createdBy,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export function ensureRecipeNutritionProgram(recipeId: Id<"recipes">) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const recipeReader = yield* RecipeReadRepository;
    const recipeWriter = yield* RecipeWriteRepository;
    const estimator = yield* NutritionEstimator;

    const recipe = yield* recipeReader.getById(recipeId);
    if (!recipe) {
      return yield* new RepositoryError({
        operation: "recipes.ensureNutrition",
        reason: "Recipe not found",
      });
    }

    if (recipe.nutrition?.version === NUTRITION_ESTIMATE_VERSION) {
      yield* logger.info("recipe.nutrition.cached", {
        recipeId,
        durationMs: Date.now() - startedAt,
        confidenceLabel: recipe.nutrition.confidenceLabel,
      });
      return recipe.nutrition;
    }

    const servingsForNutrition =
      recipe.preferredServings && recipe.preferredServings > 0
        ? Math.round(recipe.preferredServings)
        : recipe.servings;

    const nutrition = yield* estimator.estimateForRecipe({
      ingredients: recipe.ingredients,
      servings: servingsForNutrition,
    });

    yield* recipeWriter.patchNutrition(recipeId, nutrition);

    yield* logger.info("recipe.nutrition.computed", {
      recipeId,
      durationMs: Date.now() - startedAt,
      confidenceLabel: nutrition.confidenceLabel,
      confidence: nutrition.confidence,
      source: nutrition.estimationSource,
    });

    return nutrition;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("recipe.nutrition.failed", {
          recipeId,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export function updateRecipePreferredServingsProgram(
  recipeId: Id<"recipes">,
  preferredServings: number
) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const recipeReader = yield* RecipeReadRepository;
    const recipeWriter = yield* RecipeWriteRepository;
    const estimator = yield* NutritionEstimator;

    const recipe = yield* recipeReader.getById(recipeId);
    if (!recipe) {
      return yield* new RepositoryError({
        operation: "recipes.updatePreferredServings",
        reason: "Recipe not found",
      });
    }

    const normalizedServings = Math.round(preferredServings);
    if (
      !Number.isFinite(normalizedServings) ||
      normalizedServings < 1 ||
      normalizedServings > 20
    ) {
      return yield* new RepositoryError({
        operation: "recipes.updatePreferredServings",
        reason: "Preferred servings must be an integer between 1 and 20",
      });
    }

    yield* recipeWriter.patchPreferredServings(recipeId, normalizedServings);

    const nutrition = yield* estimator.estimateForRecipe({
      ingredients: recipe.ingredients,
      servings: normalizedServings,
    });
    yield* recipeWriter.patchNutrition(recipeId, nutrition);

    const updatedRecipe = yield* recipeReader.getById(recipeId);
    if (!updatedRecipe) {
      return yield* new RepositoryError({
        operation: "recipes.updatePreferredServings",
        reason: "Recipe missing after update",
      });
    }

    yield* logger.info("recipe.preferredServings.updated", {
      recipeId,
      durationMs: Date.now() - startedAt,
      previousServings: recipe.preferredServings ?? recipe.servings,
      nextServings: normalizedServings,
    });

    return updatedRecipe;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("recipe.preferredServings.failed", {
          recipeId,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export type ImportRecipeProgramError =
  | InvalidUrlError
  | UrlFetchError
  | RecipeParseError;

export type RecipeReadProgramError = RepositoryError;

export type RecipeWriteProgramError = RepositoryError;

export type RecipeNutritionProgramError = RepositoryError;

export type RecipePreferredServingsProgramError = RepositoryError;

export type RecipeDocument = Doc<"recipes">;

export type RecipeNutritionDocument = NutritionEstimate;
