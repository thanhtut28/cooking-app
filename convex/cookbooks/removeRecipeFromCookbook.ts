import { v } from "convex/values";

import { mutation } from "../_generated/server";
import {
  requireAppUserId,
  requireOwnedCookbook,
  requireOwnedRecipe,
} from "../backend/auth";
import { assertCookbookRecipeOwnershipInvariant } from "../backend/relations";

export const removeRecipeFromCookbook = mutation({
  args: {
    cookbookId: v.id("cookbooks"),
    recipeId: v.id("recipes"),
  },
  returns: v.object({ success: v.boolean() }),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const cookbook = await requireOwnedCookbook(ctx, args.cookbookId, userId);
    const recipe = await requireOwnedRecipe(ctx, args.recipeId, userId);
    assertCookbookRecipeOwnershipInvariant(cookbook, recipe, userId);

    const matchingLinks = await ctx.db
      .query("cookbook_recipe_links")
      .withIndex("by_cookbook_recipe", (q) =>
        q.eq("cookbookId", args.cookbookId).eq("recipeId", args.recipeId)
      )
      .collect();

    if (matchingLinks.length > 0) {
      await Promise.all(matchingLinks.map((link) => ctx.db.delete(link._id)));
    }

    return { success: true };
  },
});
