import { internalMutation } from "../_generated/server";
import { v } from "convex/values";

export const migrateLegacyOtherSections = internalMutation({
  args: {
    dryRun: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  returns: v.object({
    dryRun: v.boolean(),
    scannedRecipes: v.number(),
    patchedRecipes: v.number(),
    scannedGroceryItems: v.number(),
    patchedGroceryItems: v.number(),
  }),
  handler: async (ctx, args) => {
    const dryRun = args.dryRun ?? true;
    const limit = Math.max(1, Math.min(args.limit ?? 10_000, 50_000));

    const recipes = await ctx.db.query("recipes").collect();
    let patchedRecipes = 0;

    for (const recipe of recipes.slice(0, limit)) {
      const hasLegacyOther = recipe.ingredients.some(
        (ingredient) => ingredient.section === "other"
      );
      if (!hasLegacyOther) {
        continue;
      }

      patchedRecipes += 1;
      if (!dryRun) {
        await ctx.db.patch(recipe._id, {
          ingredients: recipe.ingredients.map((ingredient) =>
            ingredient.section === "other"
              ? { ...ingredient, section: "uncategorized" as const }
              : ingredient
          ),
          updatedAt: Date.now(),
        });
      }
    }

    const groceryItems = await ctx.db.query("grocery_items").collect();
    let patchedGroceryItems = 0;

    for (const item of groceryItems.slice(0, limit)) {
      if (item.section !== "other") {
        continue;
      }

      patchedGroceryItems += 1;
      if (!dryRun) {
        await ctx.db.patch(item._id, {
          section: "uncategorized",
          updatedAt: Date.now(),
        });
      }
    }

    return {
      dryRun,
      scannedRecipes: Math.min(recipes.length, limit),
      patchedRecipes,
      scannedGroceryItems: Math.min(groceryItems.length, limit),
      patchedGroceryItems,
    };
  },
});
