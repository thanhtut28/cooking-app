import { ConvexError } from "convex/values";
import { describe, expect, it } from "vitest";

import {
  normalizeCookbookKey,
  normalizeCookbookName,
  validateCookbookName,
} from "./_shared";

function getConvexErrorData(error: unknown): Record<string, unknown> {
  if (error instanceof ConvexError) {
    return (error.data ?? {}) as Record<string, unknown>;
  }
  return {};
}

describe("cookbook name helpers", () => {
  it("normalizes display names and lookup keys", () => {
    expect(normalizeCookbookName("  Quick   Weeknight   Meals ")).toBe(
      "Quick Weeknight Meals"
    );
    expect(normalizeCookbookKey("  Brunch   Favorites ")).toBe("brunch favorites");
  });

  it("accepts names after normalization inside allowed bounds", () => {
    expect(validateCookbookName("  Cozy   Soups ")).toBe("Cozy Soups");
    expect(validateCookbookName("ab")).toBe("ab");
  });

  it("rejects names shorter than the minimum length", () => {
    try {
      validateCookbookName(" a ");
      throw new Error("Expected validateCookbookName to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("INVALID_ARGUMENT");
      expect(String(data.message)).toContain("at least 2 characters");
    }
  });

  it("rejects names longer than the maximum length", () => {
    const oversizedName = "x".repeat(41);

    try {
      validateCookbookName(oversizedName);
      throw new Error("Expected validateCookbookName to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("INVALID_ARGUMENT");
      expect(String(data.message)).toContain("40 characters or fewer");
    }
  });
});
