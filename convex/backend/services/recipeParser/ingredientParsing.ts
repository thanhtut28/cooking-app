import type { ParsedRecipe } from "../../types";
import { normalizeIngredientTextCanonical } from "../ingredientTextNormalizer";

const INGREDIENT_UNIT_PATTERN =
  "cups?|tbsp\\.?|tsp\\.?|tablespoons?|teaspoons?|oz\\.?|ounces?|lbs?\\.?|pounds?|g|grams?|kg|ml|liters?|cloves?|pieces?|cans?|sticks?|pinch(?:es)?|bunch(?:es)?|sprigs?|slices?|heads?";

const QUANTITY_UNIT_INGREDIENT_REGEX = new RegExp(
  `^([\\d\\s/¼½¾⅓⅔⅛.,-]+)\\s*(?:(${INGREDIENT_UNIT_PATTERN})(?=\\s|\\(|$))?\\s*(\\([^)]*\\))?\\s*(?:of\\s+)?(.+)`,
  "i"
);

export function parseIngredientText(text: string): ParsedRecipe["ingredients"][number] {
  const cleaned = normalizeIngredientTextCanonical(text);
  if (!cleaned) {
    return { name: "", quantity: "1" };
  }

  const match = cleaned.match(QUANTITY_UNIT_INGREDIENT_REGEX);

  if (match) {
    const normalizedUnit = match[2]?.trim().replace(/\.$/, "");
    const optionalLeadingNote = normalizeIngredientTextCanonical(match[3]?.trim() ?? "");
    const normalizedBaseName = normalizeIngredientTextCanonical(match[4].trim());
    const normalizedName = [normalizedBaseName, optionalLeadingNote]
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    return {
      quantity: match[1].trim(),
      unit: normalizedUnit,
      name: normalizedName || match[4].trim(),
    };
  }

  return { name: cleaned, quantity: "1" };
}
