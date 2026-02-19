import { paginationOptsValidator, paginationResultValidator } from "convex/server";
import { v } from "convex/values";

import { query } from "../_generated/server";
import { requireAppUserId, requireOwnedCookbook } from "../backend/auth";
import { getValidCookbookRecipeLinkEntities } from "../backend/relations";
import { recipeDocumentValidator } from "../backend/validators";

export const listCookbookRecipesPaginated = query({
  args: {
    cookbookId: v.id("cookbooks"),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(recipeDocumentValidator),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const cookbook = await requireOwnedCookbook(ctx, args.cookbookId, userId);

    const linkResult = await ctx.db
      .query("cookbook_recipe_links")
      .withIndex("by_cookbook", (q) => q.eq("cookbookId", cookbook._id))
      .order("desc")
      .paginate(args.paginationOpts);

    const recipes = await Promise.all(
      linkResult.page.map(async (link) => {
        const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
        if (!entities) {
          return null;
        }

        if (String(entities.cookbook._id) !== String(cookbook._id)) {
          return null;
        }

        return entities.recipe;
      })
    );

    return {
      ...linkResult,
      page: recipes.filter((recipe): recipe is NonNullable<typeof recipe> => recipe !== null),
    };
  },
});
