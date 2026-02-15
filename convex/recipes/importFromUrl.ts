"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import * as cheerio from "cheerio";

interface ParsedRecipe {
  title: string;
  description: string;
  ingredients: { name: string; quantity: string; unit?: string }[];
  steps: { instruction: string; durationSeconds?: number }[];
  cookTimeMinutes: number;
  servings: number;
  difficulty: "easy" | "medium" | "hard";
  cuisineType?: string;
  imageUrl?: string;
  sourceUrl: string;
}

function inferDifficulty(
  stepCount: number,
  cookTimeMinutes: number
): "easy" | "medium" | "hard" {
  if (stepCount < 5 || cookTimeMinutes < 20) return "easy";
  if (stepCount > 15 || cookTimeMinutes > 60) return "hard";
  return "medium";
}

function parseIngredientText(text: string): {
  name: string;
  quantity: string;
  unit?: string;
} {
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

function parseJsonLd($: cheerio.CheerioAPI): ParsedRecipe | null {
  const scripts = $('script[type="application/ld+json"]');
  for (let i = 0; i < scripts.length; i++) {
    try {
      const text = $(scripts[i]).html();
      if (!text) continue;
      const json = JSON.parse(text);
      const recipes: Record<string, unknown>[] = [];

      if (Array.isArray(json)) {
        for (const item of json) {
          if (
            item["@type"] === "Recipe" ||
            (Array.isArray(item["@type"]) && item["@type"].includes("Recipe"))
          ) {
            recipes.push(item as Record<string, unknown>);
          }
        }
      } else if (json["@graph"] && Array.isArray(json["@graph"])) {
        for (const item of json["@graph"]) {
          if (
            item["@type"] === "Recipe" ||
            (Array.isArray(item["@type"]) && item["@type"].includes("Recipe"))
          ) {
            recipes.push(item as Record<string, unknown>);
          }
        }
      } else if (
        json["@type"] === "Recipe" ||
        (Array.isArray(json["@type"]) && json["@type"].includes("Recipe"))
      ) {
        recipes.push(json as Record<string, unknown>);
      }

      if (recipes.length === 0) continue;
      const recipe = recipes[0];

      const title = String(recipe.name || "");
      const description = String(recipe.description || "");

      const rawIngredients = Array.isArray(recipe.recipeIngredient)
        ? (recipe.recipeIngredient as string[])
        : [];
      const ingredients = rawIngredients.map((ing) =>
        parseIngredientText(String(ing))
      );

      let steps: { instruction: string; durationSeconds?: number }[] = [];
      const rawInstructions = recipe.recipeInstructions;
      if (Array.isArray(rawInstructions)) {
        steps = rawInstructions.map((step) => {
          if (typeof step === "string") {
            return { instruction: step };
          }
          const s = step as Record<string, unknown>;
          return { instruction: String(s.text || s.name || "") };
        });
      } else if (typeof rawInstructions === "string") {
        steps = rawInstructions
          .split(/\n+/)
          .filter(Boolean)
          .map((s) => ({ instruction: s.trim() }));
      }

      const cookTimeMinutes = parseDuration(
        String(recipe.cookTime || recipe.totalTime || "")
      );
      const servings = parseServings(recipe.recipeYield);

      const imageUrl = Array.isArray(recipe.image)
        ? String(recipe.image[0])
        : typeof recipe.image === "object" && recipe.image !== null
          ? String((recipe.image as Record<string, unknown>).url || "")
          : recipe.image
            ? String(recipe.image)
            : undefined;

      const cuisineType = recipe.recipeCuisine
        ? Array.isArray(recipe.recipeCuisine)
          ? String(recipe.recipeCuisine[0])
          : String(recipe.recipeCuisine)
        : undefined;

      if (!title || ingredients.length === 0 || steps.length === 0) continue;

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
    } catch {
      continue;
    }
  }
  return null;
}

function parseDuration(iso: string): number {
  if (!iso) return 30;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 30;
  const hours = parseInt(match[1] || "0", 10);
  const minutes = parseInt(match[2] || "0", 10);
  return hours * 60 + minutes || 30;
}

function parseServings(yield_: unknown): number {
  if (typeof yield_ === "number") return yield_;
  const str = Array.isArray(yield_) ? String(yield_[0]) : String(yield_ || "");
  const match = str.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 4;
}

function parseHeuristic($: cheerio.CheerioAPI): ParsedRecipe | null {
  const title =
    $("h1").first().text().trim() ||
    $('meta[property="og:title"]').attr("content") ||
    $("title").text().trim();

  if (!title) return null;

  const description =
    $('meta[property="og:description"]').attr("content") ||
    $('meta[name="description"]').attr("content") ||
    "";

  const imageUrl =
    $('meta[property="og:image"]').attr("content") || undefined;

  const ingredients: { name: string; quantity: string; unit?: string }[] = [];
  $(
    '[class*="ingredient"] li, [data-ingredient] li, .ingredients li, ul.ingredient-list li'
  ).each((_, el) => {
    const text = $(el).text().trim();
    if (text) ingredients.push(parseIngredientText(text));
  });

  const steps: { instruction: string }[] = [];
  $(
    '[class*="instruction"] li, [class*="direction"] li, [class*="step"] li, .instructions li, .directions li, ol.steps li'
  ).each((_, el) => {
    const text = $(el).text().trim();
    if (text && text.length > 10) steps.push({ instruction: text });
  });

  if (ingredients.length === 0 || steps.length === 0) return null;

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

export const importFromUrl = action({
  args: { url: v.string() },
  handler: async (_, args): Promise<ParsedRecipe> => {
    let response: Response;
    try {
      response = await fetch(args.url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; SousChefBot/1.0; +https://souschef.app)",
          Accept: "text/html",
        },
      });
    } catch {
      throw new Error("Unable to reach this URL");
    }

    if (!response.ok) {
      throw new Error("Unable to reach this URL");
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const recipe = parseJsonLd($) || parseHeuristic($);

    if (!recipe) {
      throw new Error("Could not find a recipe on this page");
    }

    recipe.sourceUrl = args.url;
    return recipe;
  },
});
