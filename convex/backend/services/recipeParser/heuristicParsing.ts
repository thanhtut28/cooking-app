import * as cheerio from "cheerio";

import { sanitizeImportedText } from "../../../../lib/utils/sanitize-imported-text";
import type { ParsedRecipe } from "../../types";
import { parseIngredientText } from "./ingredientParsing";
import { inferDifficulty } from "./recipeFields";
import { parseSteps } from "./stepParsing";

export function parseFromHeuristics($: cheerio.CheerioAPI): ParsedRecipe | null {
  const title =
    $("h1").first().text().trim() ||
    $('meta[property="og:title"]').attr("content") ||
    $("title").text().trim();

  if (!title) {
    return null;
  }

  const description =
    $('meta[property="og:description"]').attr("content") ||
    $('meta[name="description"]').attr("content") ||
    "";

  const imageUrl = $('meta[property="og:image"]').attr("content") || undefined;

  const ingredients: ParsedRecipe["ingredients"][number][] = [];
  $(
    '[class*="ingredient"] li, [data-ingredient] li, .ingredients li, ul.ingredient-list li'
  ).each((_, element) => {
    const text = sanitizeImportedText($(element).text()).trim();
    if (text) {
      const parsedIngredient = parseIngredientText(text);
      if (parsedIngredient.name.length > 0) {
        ingredients.push(parsedIngredient);
      }
    }
  });

  const rawStepInstructions: string[] = [];
  $(
    '[class*="instruction"] li, [class*="direction"] li, [class*="step"] li, .instructions li, .directions li, ol.steps li'
  ).each((_, element) => {
    const text = sanitizeImportedText($(element).text()).trim();
    if (text.length > 10) {
      rawStepInstructions.push(text);
    }
  });

  const steps = parseSteps(rawStepInstructions);

  if (ingredients.length === 0 || steps.length === 0) {
    return null;
  }

  return {
    title,
    description,
    ingredients,
    steps,
    cookTimeMinutes: 30,
    servings: 4,
    difficulty: inferDifficulty(steps.length, 30),
    imageUrl,
    sourceUrl: "",
  };
}
