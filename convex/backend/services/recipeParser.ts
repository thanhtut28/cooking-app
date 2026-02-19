import { Context, Effect, Layer } from "effect";
import * as cheerio from "cheerio";

import { RecipeParseError } from "../errors";
import type { ParsedRecipe, RecipeDifficulty, RecipeStep } from "../types";

export interface RecipeParser {
  readonly parseFromHtml: (
    html: string,
    sourceUrl: string
  ) => Effect.Effect<ParsedRecipe, RecipeParseError, never>;
}

export const RecipeParser = Context.GenericTag<RecipeParser>("backend/RecipeParser");

function inferDifficulty(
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

function parseIngredientText(text: string): ParsedRecipe["ingredients"][number] {
  const cleaned = text.replace(/\s+/g, " ").trim();

  const match = cleaned.match(
    /^([\d\s/¼½¾⅓⅔⅛.,-]+)\s*(cups?|tbsp|tsp|tablespoons?|teaspoons?|oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|liters?|cloves?|pieces?|cans?|sticks?|pinch(?:es)?|bunch(?:es)?|sprigs?|slices?|heads?)?\s*(?:of\s+)?(.+)/i
  );

  if (match) {
    return {
      quantity: match[1].trim(),
      unit: match[2]?.trim(),
      name: match[3].trim(),
    };
  }

  return { name: cleaned, quantity: "1" };
}

function parseDuration(iso: string): number {
  if (!iso) {
    return 30;
  }

  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) {
    return 30;
  }

  const hours = Number.parseInt(match[1] || "0", 10);
  const minutes = Number.parseInt(match[2] || "0", 10);

  return hours * 60 + minutes || 30;
}

function parseIsoDurationToSeconds(value: string): number | null {
  const normalized = value.trim().toUpperCase();
  if (!normalized) {
    return null;
  }

  const match = normalized.match(/^P(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)$/);
  if (!match) {
    return null;
  }

  const hours = Number.parseFloat(match[1] ?? "0");
  const minutes = Number.parseFloat(match[2] ?? "0");
  const seconds = Number.parseFloat(match[3] ?? "0");

  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return null;
  }

  return Math.round(totalSeconds);
}

function toSeconds(amount: number, rawUnit: string): number {
  const unit = rawUnit.toLowerCase();
  if (
    unit === "hour" ||
    unit === "hours" ||
    unit === "hr" ||
    unit === "hrs" ||
    unit === "h"
  ) {
    return amount * 3600;
  }

  if (
    unit === "minute" ||
    unit === "minutes" ||
    unit === "min" ||
    unit === "mins" ||
    unit === "m"
  ) {
    return amount * 60;
  }

  return amount;
}

function extractDurationSecondsFromInstruction(instruction: string): number | undefined {
  const normalized = instruction
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) {
    return undefined;
  }

  const withRangesNormalized = normalized.replace(
    /(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m|seconds?|secs?|sec|s)\b/g,
    (_full, _lowerRaw, upperRaw, unit) => `${upperRaw} ${unit}`
  );

  const durationPattern =
    /(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m|seconds?|secs?|sec|s)\b/g;
  let totalSeconds = 0;

  for (const match of withRangesNormalized.matchAll(durationPattern)) {
    const amount = Number.parseFloat(match[1]);
    if (!Number.isFinite(amount) || amount <= 0) {
      continue;
    }

    totalSeconds += toSeconds(amount, match[2]);
  }

  if (totalSeconds <= 0) {
    return undefined;
  }

  return Math.round(totalSeconds);
}

function parseStructuredStepDurationSeconds(
  stepRecord: Record<string, unknown>
): number | undefined {
  const durationKeys = [
    "duration",
    "performTime",
    "cookTime",
    "totalTime",
    "prepTime",
  ] as const;

  for (const key of durationKeys) {
    const rawValue = stepRecord[key];
    const candidate =
      typeof rawValue === "string"
        ? rawValue
        : Array.isArray(rawValue) && typeof rawValue[0] === "string"
          ? rawValue[0]
          : null;

    if (!candidate) {
      continue;
    }

    const parsed = parseIsoDurationToSeconds(candidate);
    if (parsed !== null) {
      return parsed;
    }
  }

  return undefined;
}

function toRecipeStep(
  instruction: string,
  structuredDurationSeconds?: number
): RecipeStep | null {
  const trimmed = instruction.trim();
  if (!trimmed) {
    return null;
  }

  const inferredDurationSeconds = extractDurationSecondsFromInstruction(trimmed);
  const durationSeconds = structuredDurationSeconds ?? inferredDurationSeconds;

  if (durationSeconds === undefined) {
    return { instruction: trimmed };
  }

  return {
    instruction: trimmed,
    durationSeconds,
  };
}

function parseServings(yieldValue: unknown): number {
  if (typeof yieldValue === "number") {
    return yieldValue;
  }

  const raw = Array.isArray(yieldValue)
    ? String(yieldValue[0] ?? "")
    : String(yieldValue ?? "");

  const match = raw.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 4;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function hasRecipeType(value: unknown): boolean {
  const record = asRecord(value);
  if (!record) {
    return false;
  }

  const typeValue = record["@type"];
  if (typeValue === "Recipe") {
    return true;
  }

  return Array.isArray(typeValue) && typeValue.includes("Recipe");
}

function extractRecipeCandidates(jsonValue: unknown): Array<Record<string, unknown>> {
  const candidates: Array<Record<string, unknown>> = [];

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

function parseSteps(rawInstructions: unknown): Array<RecipeStep> {
  if (Array.isArray(rawInstructions)) {
    return rawInstructions
      .map((step): RecipeStep | null => {
        if (typeof step === "string") {
          return toRecipeStep(step);
        }

        const stepRecord = asRecord(step);
        if (!stepRecord) {
          return null;
        }

        const instruction = String(stepRecord.text ?? stepRecord.name ?? "");
        const structuredDurationSeconds = parseStructuredStepDurationSeconds(stepRecord);
        return toRecipeStep(instruction, structuredDurationSeconds);
      })
      .filter((step): step is RecipeStep => step !== null);
  }

  if (typeof rawInstructions === "string") {
    return rawInstructions
      .split(/\n+/)
      .map((instruction) => toRecipeStep(instruction))
      .filter((step): step is RecipeStep => step !== null);
  }

  return [];
}

function parseImageUrl(rawImage: unknown): string | undefined {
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

function parseCuisineType(rawCuisine: unknown): string | undefined {
  if (Array.isArray(rawCuisine)) {
    return rawCuisine.length > 0 ? String(rawCuisine[0]) : undefined;
  }

  if (typeof rawCuisine === "string") {
    return rawCuisine;
  }

  return undefined;
}

function parseFromJsonLd($: cheerio.CheerioAPI): ParsedRecipe | null {
  const scripts = $('script[type="application/ld+json"]');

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
    if (recipes.length === 0) {
      continue;
    }

    const recipe = recipes[0];
    const title = String(recipe.name ?? "").trim();
    const description = String(recipe.description ?? "").trim();

    const rawIngredients = Array.isArray(recipe.recipeIngredient)
      ? recipe.recipeIngredient
      : [];

    const ingredients = rawIngredients
      .map((ingredient) => String(ingredient).trim())
      .filter(Boolean)
      .map((ingredient) => parseIngredientText(ingredient));

    const steps = parseSteps(recipe.recipeInstructions);
    const cookTimeMinutes = parseDuration(
      String(recipe.cookTime ?? recipe.totalTime ?? "")
    );
    const servings = parseServings(recipe.recipeYield);
    const imageUrl = parseImageUrl(recipe.image);
    const cuisineType = parseCuisineType(recipe.recipeCuisine);

    if (!title || ingredients.length === 0 || steps.length === 0) {
      continue;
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

  return null;
}

function parseFromHeuristics($: cheerio.CheerioAPI): ParsedRecipe | null {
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

  const ingredients: Array<ParsedRecipe["ingredients"][number]> = [];
  $(
    '[class*="ingredient"] li, [data-ingredient] li, .ingredients li, ul.ingredient-list li'
  ).each((_, element) => {
    const text = $(element).text().trim();
    if (text) {
      ingredients.push(parseIngredientText(text));
    }
  });

  const steps: Array<RecipeStep> = [];
  $(
    '[class*="instruction"] li, [class*="direction"] li, [class*="step"] li, .instructions li, .directions li, ol.steps li'
  ).each((_, element) => {
    const text = $(element).text().trim();
    if (text.length > 10) {
      const step = toRecipeStep(text);
      if (step) {
        steps.push(step);
      }
    }
  });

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

export const RecipeParserLive = Layer.succeed(RecipeParser, {
  parseFromHtml: (html, sourceUrl) =>
    Effect.gen(function* () {
      const $ = cheerio.load(html);
      const parsed = parseFromJsonLd($) || parseFromHeuristics($);

      if (!parsed) {
        return yield* new RecipeParseError({
          reason: "No structured recipe content found",
        });
      }

      return {
        ...parsed,
        sourceUrl,
      } satisfies ParsedRecipe;
    }),
});
