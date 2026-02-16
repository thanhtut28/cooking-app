import { Effect } from "effect";

import type { Id } from "../../_generated/dataModel";
import { RepositoryError } from "../errors";
import { AppLogger } from "../services/logger";
import { CookbookReadRepository } from "../services/cookbookReadRepository";

export function listUserCookbooksProgram(userId: Id<"users">) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const repository = yield* CookbookReadRepository;

    const cookbooks = yield* repository.listByUser(userId);

    yield* logger.info("cookbook.list.succeeded", {
      userId,
      durationMs: Date.now() - startedAt,
      count: cookbooks.length,
    });

    return cookbooks;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("cookbook.list.failed", {
          userId,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export type CookbookReadProgramError = RepositoryError;
