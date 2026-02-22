import { sanitizeImportedText } from "../../../../lib/utils/sanitize-imported-text";
import type { ParsedRecipe, RecipeDifficulty } from "../../types";
import { parseIngredientText } from "./ingredientParsing";
import { extractTextValue, asRecord, normalizeStepInstruction } from "./shared";

export function inferDifficulty(
  stepCount: number,
  cookTimeMinutes: number
): RecipeDifficulty {
  if (stepCount < 5 || cookTimeMinutes < 20) {
    return "easy";
  }

  if (stepCount > 15 || cookTimeMinutes > 60) {
    return "hard";
  }

  return "medium";
}

export function parseServings(yieldValue: unknown): number {
  if (typeof yieldValue === "number") {
    return yieldValue;
  }

  const raw = Array.isArray(yieldValue)
    ? String(yieldValue[0] ?? "")
    : String(yieldValue ?? "");

  const match = raw.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 4;
}

export function parseImageUrl(rawImage: unknown): string | undefined {
  if (Array.isArray(rawImage)) {
    return rawImage.length > 0 ? String(rawImage[0]) : undefined;
  }

  const imageRecord = asRecord(rawImage);
  if (imageRecord) {
    const url = imageRecord.url;
    if (url) {
      return String(url);
    }
  }

  if (rawImage) {
    return String(rawImage);
  }

  return undefined;
}

export function parseCuisineType(rawCuisine: unknown): string | undefined {
  if (Array.isArray(rawCuisine)) {
    return rawCuisine.length > 0 ? String(rawCuisine[0]) : undefined;
  }

  if (typeof rawCuisine === "string") {
    return rawCuisine;
  }

  return undefined;
}

export function parseIngredients(
  rawIngredients: unknown
): ParsedRecipe["ingredients"][number][] {
  const ingredientTexts: string[] = [];

  if (Array.isArray(rawIngredients)) {
    for (const ingredientEntry of rawIngredients) {
      if (typeof ingredientEntry === "string") {
        ingredientTexts.push(sanitizeImportedText(ingredientEntry));
        continue;
      }

      const record = asRecord(ingredientEntry);
      if (!record) {
        continue;
      }

      const text = extractTextValue(record.text ?? record.name);
      if (text) {
        ingredientTexts.push(sanitizeImportedText(text));
      }
    }
  } else if (typeof rawIngredients === "string") {
    ingredientTexts.push(
      ...rawIngredients
        .split(/\n+/)
        .map((entry) => sanitizeImportedText(entry))
    );
  }

  return ingredientTexts
    .map((ingredient) => normalizeStepInstruction(ingredient))
    .filter(Boolean)
    .map((ingredient) => parseIngredientText(ingredient))
    .filter((ingredient) => ingredient.name.length > 0);
}
