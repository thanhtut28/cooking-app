import { describe, expect, it } from "vitest";

import { normalizeIngredientTextForDisplay } from "./ingredient-display-normalizer";

describe("normalizeIngredientTextForDisplay", () => {
  it("collapses repeated whitespace", () => {
    expect(normalizeIngredientTextForDisplay("  chopped   onion  ")).toBe("chopped onion");
  });

  it("removes spaces before punctuation and normalizes separator spacing", () => {
    expect(normalizeIngredientTextForDisplay("onion ,diced;fresh")).toBe("onion, diced; fresh");
  });

  it("removes trailing punctuation noise", () => {
    expect(normalizeIngredientTextForDisplay("garlic cloves;;;")).toBe("garlic cloves");
    expect(normalizeIngredientTextForDisplay("tomato paste...")).toBe("tomato paste");
  });

  it("removes unmatched opening brackets but keeps text", () => {
    expect(normalizeIngredientTextForDisplay("chicken broth (low sodium")).toBe(
      "chicken broth low sodium"
    );
  });

  it("removes unmatched closing brackets", () => {
    expect(normalizeIngredientTextForDisplay("tomato paste )")).toBe("tomato paste");
    expect(normalizeIngredientTextForDisplay("carrot]")).toBe("carrot");
  });

  it("preserves balanced bracketed details", () => {
    expect(normalizeIngredientTextForDisplay("beans (drained), rinsed")).toBe(
      "beans (drained), rinsed"
    );
    expect(normalizeIngredientTextForDisplay("[optional] chili flakes")).toBe(
      "[optional] chili flakes"
    );
  });

  it("preserves fractions and slash-separated values", () => {
    expect(normalizeIngredientTextForDisplay("1/2 cup milk")).toBe("1/2 cup milk");
    expect(normalizeIngredientTextForDisplay("2 1/2 tbsp olive oil")).toBe(
      "2 1/2 tbsp olive oil"
    );
  });

  it("reshapes optional note into a single parenthetical when safe", () => {
    expect(normalizeIngredientTextForDisplay("paprika regular/sweet (or smoky)")).toBe(
      "paprika (regular/sweet or smoky)"
    );
    expect(normalizeIngredientTextForDisplay("chili flakes mild (or hot)")).toBe(
      "chili flakes (mild or hot)"
    );
  });

  it("keeps literal structure for complex clauses or quantity-like values", () => {
    expect(normalizeIngredientTextForDisplay("onion finely diced (or roughly chopped)")).toBe(
      "onion finely diced (or roughly chopped)"
    );
    expect(normalizeIngredientTextForDisplay("milk 2% (or whole)")).toBe(
      "milk 2% (or whole)"
    );
  });

  it("removes html artifacts while preserving optional notes", () => {
    expect(normalizeIngredientTextForDisplay("1 tbsp. (or more) &nbsp; vegetable oil")).toBe(
      "1 tbsp. (or more) vegetable oil"
    );
    expect(normalizeIngredientTextForDisplay("&lt;strong&gt;salt&lt;/strong&gt; &amp; pepper")).toBe(
      "salt & pepper"
    );
  });
});
