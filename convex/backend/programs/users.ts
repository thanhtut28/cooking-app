import { Effect } from "effect";

import { RepositoryError } from "../errors";
import { AppLogger } from "../services/logger";
import { UserRepository, type EnsureUserInput } from "../services/userRepository";

export function ensureCurrentUserProgram(input: EnsureUserInput) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const repository = yield* UserRepository;

    const userId = yield* repository.ensureForAuthSubject(input);

    yield* logger.info("user.ensureCurrentUser.succeeded", {
      userId,
      authSubject: input.authSubject,
      durationMs: Date.now() - startedAt,
    });

    return userId;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("user.ensureCurrentUser.failed", {
          authSubject: input.authSubject,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export function getCurrentUserProgram(authSubject: string) {
  const startedAt = Date.now();

  return Effect.gen(function* () {
    const logger = yield* AppLogger;
    const repository = yield* UserRepository;

    const user = yield* repository.getByAuthSubject(authSubject);

    yield* logger.info("user.getCurrentUser.succeeded", {
      authSubject,
      durationMs: Date.now() - startedAt,
      found: user !== null,
    });

    return user;
  }).pipe(
    Effect.tapError((error) =>
      Effect.gen(function* () {
        const logger = yield* AppLogger;
        yield* logger.error("user.getCurrentUser.failed", {
          authSubject,
          durationMs: Date.now() - startedAt,
          errorTag: error._tag,
        });
      })
    )
  );
}

export type UserProgramError = RepositoryError;
