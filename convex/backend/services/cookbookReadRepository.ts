import { Context, Effect, Layer } from "effect";

import type { Doc, Id } from "../../_generated/dataModel";
import type { DatabaseReader } from "../../_generated/server";
import { RepositoryError, formatUnknownCause } from "../errors";

export interface CookbookReadRepository {
  readonly listByUser: (
    userId: Id<"users">
  ) => Effect.Effect<Array<Doc<"cookbooks">>, RepositoryError, never>;
}

export const CookbookReadRepository =
  Context.GenericTag<CookbookReadRepository>(
    "backend/CookbookReadRepository"
  );

export function makeCookbookReadRepositoryLayer(
  db: DatabaseReader
): Layer.Layer<CookbookReadRepository> {
  return Layer.succeed(CookbookReadRepository, {
    listByUser: (userId) =>
      Effect.tryPromise({
        try: () =>
          db
            .query("cookbooks")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .order("desc")
            .collect(),
        catch: (cause) =>
          new RepositoryError({
            operation: "cookbooks.listByUser",
            reason: formatUnknownCause(cause),
          }),
      }),
  });
}
