import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId, requireOwnedCookbook } from "../backend/auth";

export const deleteCookbook = mutation({
  args: {
    cookbookId: v.id("cookbooks"),
  },
  returns: v.object({
    success: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const cookbook = await requireOwnedCookbook(ctx, args.cookbookId, userId);

    const links = await ctx.db
      .query("cookbook_recipe_links")
      .withIndex("by_cookbook", (q) => q.eq("cookbookId", cookbook._id))
      .collect();

    await Promise.all(links.map((link) => ctx.db.delete(link._id)));
    await ctx.db.delete(cookbook._id);
    return { success: true };
  },
});
