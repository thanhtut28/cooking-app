import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import {
  requireAppUserId,
  requireOwnedCookbook,
  requireOwnedRecipe,
} from "../backend/auth";
import {
  assertCookbookRecipeOwnershipInvariant,
  getValidCookbookRecipeLinkEntities,
} from "../backend/relations";
import { cookbookRecipeLinkDocumentValidator } from "../backend/validators";

export const addRecipeToCookbook = mutation({
  args: {
    cookbookId: v.id("cookbooks"),
    recipeId: v.id("recipes"),
  },
  returns: cookbookRecipeLinkDocumentValidator,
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

    const invalidLinkIds: typeof matchingLinks[number]["_id"][] = [];
    for (const link of matchingLinks) {
      const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
      if (entities) {
        return link;
      }
      invalidLinkIds.push(link._id);
    }

    if (invalidLinkIds.length > 0) {
      await Promise.all(invalidLinkIds.map((linkId) => ctx.db.delete(linkId)));
    }

    const linkId = await ctx.db.insert("cookbook_recipe_links", {
      userId,
      cookbookId: args.cookbookId,
      recipeId: args.recipeId,
      createdAt: Date.now(),
    });

    const link = await ctx.db.get(linkId);
    if (!link) {
      throw new ConvexError({
        code: "INTERNAL_ERROR",
        message: "Unable to create cookbook link.",
      });
    }

    return link;
  },
});
