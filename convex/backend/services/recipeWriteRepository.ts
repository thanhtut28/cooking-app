import { Context, Effect, Layer } from "effect";

import type { Id } from "../../_generated/dataModel";
import type { DatabaseWriter } from "../../_generated/server";
import { RepositoryError, formatUnknownCause } from "../errors";
import type { NutritionEstimate, SaveRecipeInput } from "../types";

export interface RecipeWriteRepositoryService {
  readonly saveImported: (
    input: SaveRecipeInput,
    createdBy: Id<"users">
  ) => Effect.Effect<Id<"recipes">, RepositoryError, never>;
  readonly patchPreferredServings: (
    recipeId: Id<"recipes">,
    preferredServings: number
  ) => Effect.Effect<void, RepositoryError, never>;
  readonly patchNutrition: (
    recipeId: Id<"recipes">,
    nutrition: NutritionEstimate
  ) => Effect.Effect<void, RepositoryError, never>;
}

export const RecipeWriteRepository = Context.GenericTag<RecipeWriteRepositoryService>(
  "backend/RecipeWriteRepository"
);

export function makeRecipeWriteRepositoryLayer(
  db: DatabaseWriter
): Layer.Layer<RecipeWriteRepositoryService> {
  return Layer.succeed(RecipeWriteRepository, {
    saveImported: (input, createdBy) =>
      Effect.tryPromise({
        try: () => {
          const now = Date.now();
          return db.insert("recipes", {
            title: input.title,
            description: input.description,
            ingredients: input.ingredients,
            steps: input.steps,
            cookTimeMinutes: input.cookTimeMinutes,
            servings: input.servings,
            preferredServings: input.preferredServings,
            difficulty: input.difficulty,
            cuisineType: input.cuisineType,
            imageUrl: input.imageUrl,
            nutrition: input.nutrition,
            importOriginal: input.importOriginal,
            narrativeContent: input.narrativeContent,
            enrichment: input.enrichment,
            source: "imported",
            sourceUrl: input.sourceUrl,
            createdBy,
            updatedAt: now,
          });
        },
        catch: (cause) =>
          new RepositoryError({
            operation: "recipes.saveImported",
            reason: formatUnknownCause(cause),
          }),
      }),
    patchPreferredServings: (recipeId, preferredServings) =>
      Effect.tryPromise({
        try: () =>
          db.patch(recipeId, {
            preferredServings,
            updatedAt: Date.now(),
          }),
        catch: (cause) =>
          new RepositoryError({
            operation: "recipes.patchPreferredServings",
            reason: formatUnknownCause(cause),
          }),
      }),
    patchNutrition: (recipeId, nutrition) =>
      Effect.tryPromise({
        try: () =>
          db.patch(recipeId, {
            nutrition,
            updatedAt: Date.now(),
          }),
        catch: (cause) =>
          new RepositoryError({
            operation: "recipes.patchNutrition",
            reason: formatUnknownCause(cause),
          }),
      }),
  });
}
