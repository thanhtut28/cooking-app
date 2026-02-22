import { Effect } from "effect";

import {
  formatUnknownCause,
  InvalidUrlError,
  RecipeParseError,
  RepositoryError,
  UrlFetchError,
} from "../errors";
import { IngredientClassifier } from "../services/ingredientClassifier";
import { AppLogger } from "../services/logger";
import { NutritionEstimator } from "../services/nutritionEstimator";
import { RecipeNarrativeEnricher } from "../services/recipeNarrativeEnricher";
import { RecipeParser } from "../services/recipeParser";
import { RecipeReadRepository } from "../services/recipeReadRepository";
import { RecipeWriteRepository } from "../services/recipeWriteRepository";
import { UrlFetcher } from "../services/urlFetcher";
import type {
  NutritionEstimate,
  RecipeImportStageUpdate,
  SaveRecipeInput,
} from "../types";
import type { Doc, Id } from "../../_generated/dataModel";

interface ImportRecipeFromUrlProgramOptions {
  readonly onStageUpdate?: (
    update: RecipeImportStageUpdate
  ) => void | Promise<void>;
}

function formatImportStageFailure(error: unknown): string {
  const maybeTag =
    typeof error === "object" && error !== null && "_tag" in error
      ? String((error as { _tag?: string })._tag)
      : null;

  switch (maybeTag) {
    case "InvalidUrlError":
      return "Please provide a valid URL.";
    case "UrlFetchError":
      return "Unable to fetch this page.";
    case "RecipeParseError":
      return "Could not find a recipe on this page.";
    case "RepositoryError":
      return "Import pipeline hit a storage error.";
    default:
      return formatUnknownCause(error);
  }
}

function reportImportStage(
  options: ImportRecipeFromUrlProgramOptions | undefined,
  update: RecipeImportStageUpdate
) {
  if (!options?.onStageUpdate) {
    return Effect.void;
  }

  return Effect.tryPromise({
    try: () => Promise.resolve(options.onStageUpdate?.(update)),
    catch: () => undefined,
  }).pipe(
    Effect.catchAll(() => Effect.void),
    Effect.asVoid
  );
}

export function importRecipeFromUrlProgram(
  url: string,
  options?: ImportRecipeFromUrlProgramOptions
) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const fetcher = yield* UrlFetcher;
    const parser = yield* RecipeParser;
    const ingredientClassifier = yield* IngredientClassifier;
    const narrativeEnricher = yield* RecipeNarrativeEnricher;

    yield* logger.info("recipe.import.started", { url });

    yield* reportImportStage(options, {
      stage: "fetch_html",
      status: "running",
      message: "Fetching recipe page...",
    });
    const html = yield* fetcher.fetchHtml(url).pipe(
      Effect.tapError((error) =>
        reportImportStage(options, {
          stage: "fetch_html",
          status: "failed",
          message: formatImportStageFailure(error),
        })
      )
    );
    yield* reportImportStage(options, {
      stage: "fetch_html",
      status: "completed",
      message: "Page fetched.",
    });

    yield* reportImportStage(options, {
      stage: "parse_recipe",
      status: "running",
      message: "Parsing ingredients and steps...",
    });
    const parsedRecipe = yield* parser.parseFromHtml(html, url).pipe(
      Effect.tapError((error) =>
        reportImportStage(options, {
          stage: "parse_recipe",
          status: "failed",
          message: formatImportStageFailure(error),
        })
      )
    );
    yield* reportImportStage(options, {
      stage: "parse_recipe",
      status: "completed",
      message: `${parsedRecipe.ingredients.length} ingredients, ${parsedRecipe.steps.length} steps detected.`,
    });

    yield* reportImportStage(options, {
      stage: "classify_ingredients",
      status: "running",
      message: "Classifying ingredients...",
    });
    const enrichedIngredients = yield* ingredientClassifier
      .classifyIngredients(parsedRecipe.ingredients)
      .pipe(
        Effect.tapError((error) =>
          reportImportStage(options, {
            stage: "classify_ingredients",
            status: "failed",
            message: formatImportStageFailure(error),
          })
        )
      );
    yield* reportImportStage(options, {
      stage: "classify_ingredients",
      status: "completed",
      message: "Ingredient map ready.",
    });

    const recipeWithIngredients = { ...parsedRecipe, ingredients: enrichedIngredients };
    yield* reportImportStage(options, {
      stage: "enrich_narrative",
      status: "running",
      message: "Building narrative guidance...",
    });
    const enrichedRecipe = yield* narrativeEnricher
      .enrichParsedRecipe(recipeWithIngredients)
      .pipe(
        Effect.tapError((error) =>
          reportImportStage(options, {
            stage: "enrich_narrative",
            status: "failed",
            message: formatImportStageFailure(error),
          })
        )
      );

    if ((enrichedRecipe.enrichment?.warnings.length ?? 0) > 0) {
      yield* logger.warn("recipe.import.enrichment.warn", {
        url,
        warnings: enrichedRecipe.enrichment?.warnings,
      });

      yield* reportImportStage(options, {
        stage: "enrich_narrative",
        status: "degraded",
        message:
          enrichedRecipe.enrichment?.warnings[0] ??
          "AI enrichment was degraded, fallback narrative applied.",
      });
    } else {
      yield* reportImportStage(options, {
        stage: "enrich_narrative",
        status: "completed",
        message: "Narrative guidance ready.",
      });
    }

    yield* reportImportStage(options, {
      stage: "finalize",
      status: "running",
      message: "Finalizing imported recipe...",
    });
    yield* logger.info("recipe.import.succeeded", {
      url,
      durationMs: Date.now() - startedAt,
      ingredientCount: enrichedRecipe.ingredients.length,
      stepCount: enrichedRecipe.steps.length,
      enrichmentProvider: enrichedRecipe.enrichment?.provider,
    });
    yield* reportImportStage(options, {
      stage: "finalize",
      status: "completed",
      message: "Import complete.",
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

    if (recipe.nutrition) {
      yield* logger.info("recipe.nutrition.cached", {
        recipeId,
        durationMs: Date.now() - startedAt,
        confidenceLabel: recipe.nutrition.confidenceLabel,
      });
      return recipe.nutrition;
    }

    const nutrition = yield* estimator.estimateForRecipe({
      ingredients: recipe.ingredients,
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
