import { paginationOptsValidator, paginationResultValidator } from "convex/server";
import { v } from "convex/values";

import type { Doc } from "../_generated/dataModel";
import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { recipeDocumentValidator } from "../backend/validators";

const recipeCategoryFilterValidator = v.union(
  v.literal("all"),
  v.literal("quick"),
  v.literal("difficulty"),
  v.literal("cuisine"),
  v.literal("collection")
);

function normalizeCuisine(value: string | undefined): string | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
}

function matchesFilter(
  recipe: Doc<"recipes">,
  filter: "all" | "quick" | "difficulty" | "cuisine" | "collection",
  options: {
    normalizedCuisine: string | null;
    normalizedDifficulty: string | null;
    collectionRecipeIds: Set<string> | null;
  }
): boolean {
  switch (filter) {
    case "all":
      return true;
    case "quick":
      return recipe.cookTimeMinutes <= 30;
    case "difficulty":
      return (
        options.normalizedDifficulty !== null &&
        recipe.difficulty === options.normalizedDifficulty
      );
    case "cuisine":
      return (
        options.normalizedCuisine !== null &&
        normalizeCuisine(recipe.cuisineType) === options.normalizedCuisine
      );
    case "collection":
      return (
        options.collectionRecipeIds !== null &&
        options.collectionRecipeIds.has(String(recipe._id))
      );
    default:
      return true;
  }
}

export const listUserRecipesByCategoryPaginated = query({
  args: {
    filter: recipeCategoryFilterValidator,
    value: v.optional(v.string()),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(recipeDocumentValidator),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const filter = args.filter;
    const targetItems = Math.max(1, Math.floor(args.paginationOpts.numItems));
    const page: Doc<"recipes">[] = [];

    let normalizedCuisine: string | null = null;
    let normalizedDifficulty: string | null = null;
    let collectionRecipeIds: Set<string> | null = null;

    if (filter === "difficulty") {
      const allowedDifficulties = new Set(["easy", "medium", "hard"]);
      normalizedDifficulty = args.value?.trim().toLowerCase() ?? null;
      if (
        !normalizedDifficulty ||
        !allowedDifficulties.has(normalizedDifficulty)
      ) {
        return {
          page,
          continueCursor: args.paginationOpts.cursor ?? "",
          isDone: true,
        };
      }
    }

    if (filter === "cuisine") {
      normalizedCuisine = normalizeCuisine(args.value);
      if (!normalizedCuisine) {
        return {
          page,
          continueCursor: args.paginationOpts.cursor ?? "",
          isDone: true,
        };
      }
    }

    if (filter === "collection") {
      if (!args.value) {
        return {
          page,
          continueCursor: args.paginationOpts.cursor ?? "",
          isDone: true,
        };
      }

      const userCookbooks = await ctx.db
        .query("cookbooks")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();

      const cookbook = userCookbooks.find(
        (item) => String(item._id) === args.value
      );

      if (!cookbook || cookbook.recipeIds.length === 0) {
        return {
          page,
          continueCursor: args.paginationOpts.cursor ?? "",
          isDone: true,
        };
      }

      collectionRecipeIds = new Set(cookbook.recipeIds.map((id) => String(id)));
    }

    const batchSize = Math.max(targetItems, 32);
    let cursor = args.paginationOpts.cursor;
    let continueCursor = args.paginationOpts.cursor ?? "";
    let isDone = false;
    let readPasses = 0;
    const maxReadPasses = 8;

    while (page.length < targetItems && !isDone && readPasses < maxReadPasses) {
      const batch = await ctx.db
        .query("recipes")
        .withIndex("by_user", (q) => q.eq("createdBy", userId))
        .order("desc")
        .paginate({
          ...args.paginationOpts,
          cursor,
          numItems: batchSize,
        });

      continueCursor = batch.continueCursor;
      isDone = batch.isDone;
      cursor = batch.continueCursor;

      for (const recipe of batch.page) {
        if (
          matchesFilter(recipe, filter, {
            normalizedCuisine,
            normalizedDifficulty,
            collectionRecipeIds,
          })
        ) {
          page.push(recipe);
          if (page.length === targetItems) {
            break;
          }
        }
      }

      readPasses += 1;
    }

    return {
      page,
      continueCursor,
      isDone,
    };
  },
});
