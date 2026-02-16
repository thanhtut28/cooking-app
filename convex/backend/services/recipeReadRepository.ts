import { Context, Effect, Layer } from "effect";

import type { Doc, Id } from "../../_generated/dataModel";
import type { DatabaseReader } from "../../_generated/server";
import { RepositoryError, formatUnknownCause } from "../errors";

export interface RecipeReadRepository {
  readonly getById: (
    recipeId: Id<"recipes">
  ) => Effect.Effect<Doc<"recipes"> | null, RepositoryError, never>;
  readonly listByUser: (
    userId: Id<"users">
  ) => Effect.Effect<Array<Doc<"recipes">>, RepositoryError, never>;
}

export const RecipeReadRepository = Context.GenericTag<RecipeReadRepository>(
  "backend/RecipeReadRepository"
);

export function makeRecipeReadRepositoryLayer(
  db: DatabaseReader
): Layer.Layer<RecipeReadRepository> {
  return Layer.succeed(RecipeReadRepository, {
    getById: (recipeId) =>
      Effect.tryPromise({
        try: () => db.get(recipeId),
        catch: (cause) =>
          new RepositoryError({
            operation: "recipes.getById",
            reason: formatUnknownCause(cause),
          }),
      }),
    listByUser: (userId) =>
      Effect.tryPromise({
        try: () =>
          db
            .query("recipes")
            .withIndex("by_user", (q) => q.eq("createdBy", userId))
            .order("desc")
            .collect(),
        catch: (cause) =>
          new RepositoryError({
            operation: "recipes.listByUser",
            reason: formatUnknownCause(cause),
          }),
      }),
  });
}
