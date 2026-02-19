import { ConvexError } from "convex/values";
import { describe, expect, it, vi } from "vitest";

import {
  assertCookbookRecipeOwnershipInvariant,
  getValidCookbookRecipeLinkEntities,
} from "./relations";
import { asId } from "../test/helpers";

function getConvexErrorData(error: unknown): Record<string, unknown> {
  if (error instanceof ConvexError) {
    return (error.data ?? {}) as Record<string, unknown>;
  }
  return {};
}

describe("cookbook/recipe relation guards", () => {
  it("asserts ownership invariant when cookbook, recipe, and user match", () => {
    const userId = asId<"users">("users:1");
    const cookbook = { userId };
    const recipe = { createdBy: userId };

    expect(() =>
      assertCookbookRecipeOwnershipInvariant(cookbook as never, recipe as never, userId)
    ).not.toThrow();
  });

  it("throws UNAUTHORIZED when ownership does not match", () => {
    const cookbook = { userId: asId<"users">("users:1") };
    const recipe = { createdBy: asId<"users">("users:2") };
    const authenticatedUserId = asId<"users">("users:1");

    try {
      assertCookbookRecipeOwnershipInvariant(
        cookbook as never,
        recipe as never,
        authenticatedUserId
      );
      throw new Error("Expected invariant guard to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("UNAUTHORIZED");
    }
  });

  it("returns null when linked entities are missing", async () => {
    const link = {
      userId: asId<"users">("users:1"),
      cookbookId: asId<"cookbooks">("cookbooks:1"),
      recipeId: asId<"recipes">("recipes:missing"),
    };
    const ctx = {
      db: {
        get: vi
          .fn()
          .mockResolvedValueOnce({ _id: link.cookbookId, userId: link.userId })
          .mockResolvedValueOnce(null),
      },
    };

    await expect(
      getValidCookbookRecipeLinkEntities(ctx as never, link as never)
    ).resolves.toBeNull();
  });

  it("returns null when link owner does not match entity owners", async () => {
    const link = {
      userId: asId<"users">("users:1"),
      cookbookId: asId<"cookbooks">("cookbooks:1"),
      recipeId: asId<"recipes">("recipes:1"),
    };
    const ctx = {
      db: {
        get: vi
          .fn()
          .mockResolvedValueOnce({ _id: link.cookbookId, userId: asId<"users">("users:2") })
          .mockResolvedValueOnce({ _id: link.recipeId, createdBy: link.userId }),
      },
    };

    await expect(
      getValidCookbookRecipeLinkEntities(ctx as never, link as never)
    ).resolves.toBeNull();
  });

  it("returns null when expectedUserId does not match link owner", async () => {
    const link = {
      userId: asId<"users">("users:1"),
      cookbookId: asId<"cookbooks">("cookbooks:1"),
      recipeId: asId<"recipes">("recipes:1"),
    };
    const ctx = {
      db: {
        get: vi
          .fn()
          .mockResolvedValueOnce({ _id: link.cookbookId, userId: link.userId })
          .mockResolvedValueOnce({ _id: link.recipeId, createdBy: link.userId }),
      },
    };

    await expect(
      getValidCookbookRecipeLinkEntities(
        ctx as never,
        link as never,
        asId<"users">("users:2")
      )
    ).resolves.toBeNull();
  });

  it("returns cookbook and recipe when the relation is valid", async () => {
    const link = {
      userId: asId<"users">("users:1"),
      cookbookId: asId<"cookbooks">("cookbooks:1"),
      recipeId: asId<"recipes">("recipes:1"),
    };
    const cookbook = { _id: link.cookbookId, userId: link.userId };
    const recipe = { _id: link.recipeId, createdBy: link.userId };
    const ctx = {
      db: {
        get: vi.fn().mockResolvedValueOnce(cookbook).mockResolvedValueOnce(recipe),
      },
    };

    await expect(
      getValidCookbookRecipeLinkEntities(ctx as never, link as never, link.userId)
    ).resolves.toEqual({ cookbook, recipe });
  });
});
