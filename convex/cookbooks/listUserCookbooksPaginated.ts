import { paginationOptsValidator, paginationResultValidator } from "convex/server";

import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { getValidCookbookRecipeLinkEntities } from "../backend/relations";
import { cookbookSummaryValidator } from "../backend/validators";

export const listUserCookbooksPaginated = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(cookbookSummaryValidator),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);

    const result = await ctx.db
      .query("cookbooks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .paginate(args.paginationOpts);

    const page = await Promise.all(
      result.page.map(async (cookbook) => {
        const links = await ctx.db
          .query("cookbook_recipe_links")
          .withIndex("by_cookbook", (q) => q.eq("cookbookId", cookbook._id))
          .collect();

        let validLinkCount = 0;
        for (const link of links) {
          const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
          if (!entities) {
            continue;
          }
          if (String(entities.cookbook._id) === String(cookbook._id)) {
            validLinkCount += 1;
          }
        }

        return {
          ...cookbook,
          recipeCount: validLinkCount,
        };
      })
    );

    return {
      ...result,
      page,
    };
  },
});
