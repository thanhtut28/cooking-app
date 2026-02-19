import { describe, expect, it } from "vitest";

import {
  InvalidUrlError,
  RecipeParseError,
  RepositoryError,
  UrlFetchError,
  backendErrorToMessage,
  formatUnknownCause,
} from "./errors";

describe("backendErrorToMessage", () => {
  it("maps import-related errors to friendly messages", () => {
    expect(backendErrorToMessage(new InvalidUrlError({ url: "bad" }))).toBe(
      "Please provide a valid URL"
    );
    expect(
      backendErrorToMessage(
        new UrlFetchError({ url: "https://example.com", reason: "timeout" })
      )
    ).toBe("Unable to reach this URL");
    expect(
      backendErrorToMessage(new RecipeParseError({ reason: "missing json-ld" }))
    ).toBe("Could not find a recipe on this page");
  });

  it("maps repository operation groups to stable UI messages", () => {
    expect(
      backendErrorToMessage(
        new RepositoryError({
          operation: "recipes.saveImported",
          reason: "insert failed",
        })
      )
    ).toBe("Failed to save recipe");

    expect(
      backendErrorToMessage(
        new RepositoryError({
          operation: "recipes.updatePreferredServings",
          reason: "bad input",
        })
      )
    ).toBe("Unable to update servings");
    expect(
      backendErrorToMessage(
        new RepositoryError({
          operation: "recipes.patchPreferredServings",
          reason: "patch failed",
        })
      )
    ).toBe("Unable to update servings");

    expect(
      backendErrorToMessage(
        new RepositoryError({
          operation: "recipes.ensureNutrition",
          reason: "missing recipe",
        })
      )
    ).toBe("Unable to calculate nutrition");
    expect(
      backendErrorToMessage(
        new RepositoryError({
          operation: "recipes.patchNutrition",
          reason: "patch failed",
        })
      )
    ).toBe("Unable to calculate nutrition");

    expect(
      backendErrorToMessage(
        new RepositoryError({
          operation: "users.getByAuthSubject",
          reason: "unknown",
        })
      )
    ).toBe("Unable to load data");
  });
});

describe("formatUnknownCause", () => {
  it("handles Error, string, plain objects, and circular values", () => {
    expect(formatUnknownCause(new Error("boom"))).toBe("boom");
    expect(formatUnknownCause("plain text")).toBe("plain text");
    expect(formatUnknownCause({ reason: "bad" })).toBe('{"reason":"bad"}');

    const circular: { self?: unknown } = {};
    circular.self = circular;
    expect(formatUnknownCause(circular)).toBe("Unknown cause");
  });
});
