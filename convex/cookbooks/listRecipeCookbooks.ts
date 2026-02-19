import { v } from "convex/values";

import { query } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { getValidCookbookRecipeLinkEntities } from "../backend/relations";
import { cookbookDocumentValidator } from "../backend/validators";

export const listRecipeCookbooks = query({
  args: {
    recipeId: v.id("recipes"),
  },
  returns: v.array(cookbookDocumentValidator),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const recipe = await requireOwnedRecipe(ctx, args.recipeId, userId);

    const links = await ctx.db
      .query("cookbook_recipe_links")
      .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
      .collect();

    const cookbooks = await Promise.all(
      links.map(async (link) => {
        const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
        if (!entities) {
          return null;
        }

        if (String(entities.recipe._id) !== String(recipe._id)) {
          return null;
        }

        return entities.cookbook;
      })
    );

    return cookbooks
      .filter((cookbook): cookbook is NonNullable<typeof cookbook> => cookbook !== null)
      .sort((a, b) => a.name.localeCompare(b.name));
  },
});
