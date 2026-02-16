import { Context, Effect, Layer } from "effect";

import type { Id } from "../../_generated/dataModel";
import type { DatabaseWriter } from "../../_generated/server";
import { RepositoryError, formatUnknownCause } from "../errors";
import type { NutritionEstimate, SaveRecipeInput } from "../types";

export interface RecipeWriteRepository {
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

export const RecipeWriteRepository = Context.GenericTag<RecipeWriteRepository>(
  "backend/RecipeWriteRepository"
);

export function makeRecipeWriteRepositoryLayer(
  db: DatabaseWriter
): Layer.Layer<RecipeWriteRepository> {
  return Layer.succeed(RecipeWriteRepository, {
    saveImported: (input, createdBy) =>
      Effect.tryPromise({
        try: () =>
          db.insert("recipes", {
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
            source: "imported",
            sourceUrl: input.sourceUrl,
            createdBy,
          }),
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
          }),
        catch: (cause) =>
          new RepositoryError({
            operation: "recipes.patchNutrition",
            reason: formatUnknownCause(cause),
          }),
      }),
  });
}
