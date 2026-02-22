import { describe, expect, it } from "vitest";

import { normalizeIngredientTextCanonical } from "./ingredientTextNormalizer";

describe("normalizeIngredientTextCanonical", () => {
  it("cleans punctuation around brackets while preserving detail", () => {
    expect(
      normalizeIngredientTextCanonical("1 tsp paprika (, regular/sweet (or smoky))")
    ).toBe("1 tsp paprika regular/sweet (or smoky)");
  });

  it("collapses duplicated bracket runs", () => {
    expect(
      normalizeIngredientTextCanonical("1/2 tsp garlic powder ((or more galic))")
    ).toBe("1/2 tsp garlic powder (or more galic)");
  });

  it("removes unmatched bracket characters without dropping inner words", () => {
    expect(normalizeIngredientTextCanonical("chicken broth (low sodium")).toBe(
      "chicken broth low sodium"
    );
    expect(normalizeIngredientTextCanonical("tomato paste )")).toBe("tomato paste");
  });

  it("preserves balanced parentheticals and fractions", () => {
    expect(normalizeIngredientTextCanonical("2 1/2 cups beans (drained), rinsed")).toBe(
      "2 1/2 cups beans (drained), rinsed"
    );
  });

  it("decodes html entities and strips html tags", () => {
    expect(normalizeIngredientTextCanonical("1 tbsp. (or more) &nbsp; vegetable oil")).toBe(
      "1 tbsp. (or more) vegetable oil"
    );
    expect(normalizeIngredientTextCanonical("&lt;em&gt;fresh&lt;/em&gt; basil &amp; parsley")).toBe(
      "fresh basil & parsley"
    );
  });
});
