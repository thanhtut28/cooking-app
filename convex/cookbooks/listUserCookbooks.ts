import { query } from "../_generated/server";
import { v } from "convex/values";

import { requireAppUserId } from "../backend/auth";
import { getValidCookbookRecipeLinkEntities } from "../backend/relations";
import { cookbookSummaryValidator } from "../backend/validators";

export const listUserCookbooks = query({
  args: {},
  returns: v.array(cookbookSummaryValidator),
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);

    const cookbooks = await ctx.db
      .query("cookbooks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    const summaries = cookbooks.map((cookbook) => ({
      ...cookbook,
      recipeCount: 0,
    }));

    for (const summary of summaries) {
      const links = await ctx.db
        .query("cookbook_recipe_links")
        .withIndex("by_cookbook", (q) => q.eq("cookbookId", summary._id))
        .collect();

      let validLinkCount = 0;
      for (const link of links) {
        const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
        if (!entities) {
          continue;
        }
        if (String(entities.cookbook._id) === String(summary._id)) {
          validLinkCount += 1;
        }
      }

      summary.recipeCount = validLinkCount;
    }

    return summaries;
  },
});
