import { ConvexError } from "convex/values";
import { describe, expect, it, vi } from "vitest";

import {
  requireAppUserId,
  requireIdentity,
  requireOwnedCookbook,
  requireOwnedRecipe,
  requireOwner,
} from "./auth";
import { asId } from "../test/helpers";

function getConvexErrorData(error: unknown): Record<string, unknown> {
  if (error instanceof ConvexError) {
    return (error.data ?? {}) as Record<string, unknown>;
  }
  return {};
}

describe("auth guards", () => {
  it("requireIdentity returns the authenticated identity", async () => {
    const identity = { subject: "auth-1", email: "chef@example.com" };
    const ctx = {
      auth: {
        getUserIdentity: vi.fn(async () => identity),
      },
    };

    await expect(requireIdentity(ctx as never)).resolves.toEqual(identity);
  });

  it("requireIdentity throws UNAUTHORIZED when identity is missing", async () => {
    const ctx = {
      auth: {
        getUserIdentity: vi.fn(async () => null),
      },
    };

    try {
      await requireIdentity(ctx as never);
      throw new Error("Expected requireIdentity to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("UNAUTHORIZED");
    }
  });

  it("requireAppUserId resolves the local user id", async () => {
    const userId = asId<"users">("users:1");
    const identity = { subject: "auth-1" };
    const first = vi.fn(async () => ({ _id: userId }));
    const withIndex = vi.fn((_indexName: string, buildIndex: (q: unknown) => unknown) => {
      buildIndex({ eq: vi.fn(() => null) });
      return { first };
    });
    const query = vi.fn(() => ({ withIndex }));

    const ctx = {
      auth: {
        getUserIdentity: vi.fn(async () => identity),
      },
      db: {
        query,
      },
    };

    await expect(requireAppUserId(ctx as never)).resolves.toBe(userId);
    expect(query).toHaveBeenCalledWith("users");
  });

  it("requireAppUserId throws PROFILE_NOT_FOUND when no profile exists", async () => {
    const ctx = {
      auth: {
        getUserIdentity: vi.fn(async () => ({ subject: "auth-2" })),
      },
      db: {
        query: vi.fn(() => ({
          withIndex: vi.fn(() => ({
            first: vi.fn(async () => null),
          })),
        })),
      },
    };

    try {
      await requireAppUserId(ctx as never);
      throw new Error("Expected requireAppUserId to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("PROFILE_NOT_FOUND");
    }
  });

  it("requireOwner throws UNAUTHORIZED when owner and authenticated user differ", () => {
    const owner = asId<"users">("users:owner");
    const authenticated = asId<"users">("users:viewer");

    try {
      requireOwner(owner, authenticated);
      throw new Error("Expected requireOwner to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("UNAUTHORIZED");
    }
  });

  it("requireOwnedRecipe returns recipe when ownership matches", async () => {
    const userId = asId<"users">("users:1");
    const recipeId = asId<"recipes">("recipes:1");
    const recipe = { _id: recipeId, createdBy: userId };
    const ctx = {
      db: {
        get: vi.fn(async () => recipe),
      },
    };

    await expect(requireOwnedRecipe(ctx as never, recipeId, userId)).resolves.toEqual(recipe);
  });

  it("requireOwnedRecipe throws NOT_FOUND for missing recipes", async () => {
    const userId = asId<"users">("users:1");
    const recipeId = asId<"recipes">("recipes:missing");
    const ctx = {
      db: {
        get: vi.fn(async () => null),
      },
    };

    try {
      await requireOwnedRecipe(ctx as never, recipeId, userId);
      throw new Error("Expected requireOwnedRecipe to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("NOT_FOUND");
    }
  });

  it("requireOwnedCookbook enforces cookbook ownership", async () => {
    const userId = asId<"users">("users:1");
    const cookbookId = asId<"cookbooks">("cookbooks:1");
    const ctx = {
      db: {
        get: vi.fn(async () => ({ _id: cookbookId, userId: asId<"users">("users:2") })),
      },
    };

    try {
      await requireOwnedCookbook(ctx as never, cookbookId, userId);
      throw new Error("Expected requireOwnedCookbook to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("UNAUTHORIZED");
    }
  });
});
