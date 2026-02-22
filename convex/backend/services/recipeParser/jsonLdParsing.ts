import * as cheerio from "cheerio";

import type { ParsedRecipe } from "../../types";
import { parseDuration } from "./durationParsing";
import {
  inferDifficulty,
  parseCuisineType,
  parseImageUrl,
  parseIngredients,
  parseServings,
} from "./recipeFields";
import { asRecord, toTypeValues } from "./shared";
import { parseSteps } from "./stepParsing";

function hasRecipeType(value: unknown): boolean {
  const record = asRecord(value);
  if (!record) {
    return false;
  }

  return toTypeValues(record["@type"]).includes("recipe");
}

function extractRecipeCandidates(jsonValue: unknown): Record<string, unknown>[] {
  const candidates: Record<string, unknown>[] = [];

  if (Array.isArray(jsonValue)) {
    for (const item of jsonValue) {
      candidates.push(...extractRecipeCandidates(item));
    }
    return candidates;
  }

  const record = asRecord(jsonValue);
  if (!record) {
    return candidates;
  }

  if (hasRecipeType(record)) {
    candidates.push(record);
  }

  const graph = record["@graph"];
  if (Array.isArray(graph)) {
    for (const item of graph) {
      const graphRecord = asRecord(item);
      if (graphRecord && hasRecipeType(graphRecord)) {
        candidates.push(graphRecord);
      }
    }
  }

  return candidates;
}

function parseRecipeCandidate(recipe: Record<string, unknown>): ParsedRecipe | null {
  const title = String(recipe.name ?? "").trim();
  const description = String(recipe.description ?? "").trim();
  const ingredients = parseIngredients(recipe.recipeIngredient);
  const steps = parseSteps(recipe.recipeInstructions);
  const cookTimeMinutes = parseDuration(
    String(recipe.cookTime ?? recipe.totalTime ?? "")
  );
  const servings = parseServings(recipe.recipeYield);
  const imageUrl = parseImageUrl(recipe.image);
  const cuisineType = parseCuisineType(recipe.recipeCuisine);

  if (!title || ingredients.length === 0 || steps.length === 0) {
    return null;
  }

  return {
    title,
    description,
    ingredients,
    steps,
    cookTimeMinutes,
    servings,
    difficulty: inferDifficulty(steps.length, cookTimeMinutes),
    cuisineType,
    imageUrl,
    sourceUrl: "",
  };
}

function scoreRecipeCandidate(recipe: ParsedRecipe): number {
  let score = 0;

  score += Math.min(recipe.steps.length, 40) * 8;
  score += Math.min(recipe.ingredients.length, 40) * 5;
  score += recipe.title ? 20 : 0;
  score += recipe.description ? 4 : 0;
  score += recipe.imageUrl ? 3 : 0;
  score += recipe.cookTimeMinutes > 0 ? 2 : 0;

  return score;
}

export function parseFromJsonLd($: cheerio.CheerioAPI): ParsedRecipe | null {
  const scripts = $('script[type="application/ld+json"]');
  let bestCandidate: { recipe: ParsedRecipe; score: number } | null = null;

  for (let i = 0; i < scripts.length; i += 1) {
    const jsonText = $(scripts[i]).html();
    if (!jsonText) {
      continue;
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonText);
    } catch {
      continue;
    }

    const recipes = extractRecipeCandidates(parsedJson);
    for (const recipeRecord of recipes) {
      const candidate = parseRecipeCandidate(recipeRecord);
      if (!candidate) {
        continue;
      }

      const score = scoreRecipeCandidate(candidate);
      if (!bestCandidate || score > bestCandidate.score) {
        bestCandidate = { recipe: candidate, score };
      }
    }
  }

  return bestCandidate?.recipe ?? null;
}
