import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";

import { RepositoryError } from "../errors";
import { getCurrentUserProgram, ensureCurrentUserProgram } from "./users";
import { UserRepository } from "../services/userRepository";
import { asId, createMockLogger } from "../../test/helpers";
import type { Doc } from "../../_generated/dataModel";

function runWithLayer<A, E, R>(
  program: Effect.Effect<A, E, R>,
  layer: Layer.Layer<R>
) {
  return Effect.runPromise(program.pipe(Effect.either, Effect.provide(layer)));
}

function makeUserDoc(overrides: Partial<Doc<"users">> = {}): Doc<"users"> {
  return {
    _id: asId<"users">("users:default"),
    _creationTime: 1,
    name: "Chef",
    skillLevel: "intermediate",
    dietaryRestrictions: [],
    cuisinePreferences: [],
    xp: 0,
    level: 1,
    totalRecipesSaved: 0,
    totalRecipesCompleted: 0,
    onboardingCompleted: false,
    ...overrides,
  };
}

describe("user programs", () => {
  it("ensureCurrentUserProgram returns user id and logs success", async () => {
    const logger = createMockLogger();
    const userId = asId<"users">("users:1");
    const ensureForAuthSubject = vi.fn(() => Effect.succeed(userId));

    const layer = Layer.merge(
      logger.layer,
      Layer.succeed(UserRepository, {
        ensureForAuthSubject,
        getByAuthSubject: vi.fn(),
      })
    );

    const result = await runWithLayer(
      ensureCurrentUserProgram({
        authSubject: "auth-1",
        name: "Chef",
        email: "chef@example.com",
      }),
      layer
    );

    expect(result._tag).toBe("Right");
    if (result._tag === "Right") {
      expect(result.right).toBe(userId);
    }
    expect(ensureForAuthSubject).toHaveBeenCalledWith({
      authSubject: "auth-1",
      name: "Chef",
      email: "chef@example.com",
    });
    expect(logger.calls.some((call) => call.message === "user.ensureCurrentUser.succeeded")).toBe(
      true
    );
  });

  it("ensureCurrentUserProgram propagates repository errors and logs failure", async () => {
    const logger = createMockLogger();
    const failure = new RepositoryError({
      operation: "users.ensureForAuthSubject",
      reason: "db unavailable",
    });

    const layer = Layer.merge(
      logger.layer,
      Layer.succeed(UserRepository, {
        ensureForAuthSubject: vi.fn(() => Effect.fail(failure)),
        getByAuthSubject: vi.fn(),
      })
    );

    const result = await runWithLayer(
      ensureCurrentUserProgram({
        authSubject: "auth-2",
        name: "Chef",
      }),
      layer
    );

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left).toBe(failure);
    }
    expect(logger.calls.some((call) => call.message === "user.ensureCurrentUser.failed")).toBe(
      true
    );
  });

  it("getCurrentUserProgram returns the user when found", async () => {
    const logger = createMockLogger();
    const user = makeUserDoc({
      _id: asId<"users">("users:1"),
      name: "Chef",
    });
    const getByAuthSubject = vi.fn(() => Effect.succeed(user));

    const layer = Layer.merge(
      logger.layer,
      Layer.succeed(UserRepository, {
        ensureForAuthSubject: vi.fn(),
        getByAuthSubject,
      })
    );

    const result = await runWithLayer(getCurrentUserProgram("auth-1"), layer);

    expect(result._tag).toBe("Right");
    if (result._tag === "Right") {
      expect(result.right).toEqual(user);
    }
    expect(getByAuthSubject).toHaveBeenCalledWith("auth-1");
    expect(logger.calls.some((call) => call.message === "user.getCurrentUser.succeeded")).toBe(
      true
    );
  });

  it("getCurrentUserProgram logs failures and keeps repository error details", async () => {
    const logger = createMockLogger();
    const failure = new RepositoryError({
      operation: "users.getByAuthSubject",
      reason: "query failed",
    });

    const layer = Layer.merge(
      logger.layer,
      Layer.succeed(UserRepository, {
        ensureForAuthSubject: vi.fn(),
        getByAuthSubject: vi.fn(() => Effect.fail(failure)),
      })
    );

    const result = await runWithLayer(getCurrentUserProgram("auth-3"), layer);

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left).toBe(failure);
    }
    expect(logger.calls.some((call) => call.message === "user.getCurrentUser.failed")).toBe(true);
  });
});
