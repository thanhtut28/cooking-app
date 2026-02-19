import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { getValidCookbookRecipeLinkEntities } from "../backend/relations";

export const repairCookbookRecipeLinks = mutation({
  args: {
    dryRun: v.optional(v.boolean()),
  },
  returns: v.object({
    scanned: v.number(),
    deletedInvalid: v.number(),
    deletedDuplicates: v.number(),
    remaining: v.number(),
  }),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const dryRun = args.dryRun ?? false;

    const links = await ctx.db
      .query("cookbook_recipe_links")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const orderedLinks = [...links].sort(
      (a, b) => b.createdAt - a.createdAt || b._creationTime - a._creationTime
    );
    const seenPairs = new Set<string>();
    const invalidLinkIds: typeof links[number]["_id"][] = [];
    const duplicateLinkIds: typeof links[number]["_id"][] = [];

    for (const link of orderedLinks) {
      const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
      if (!entities) {
        invalidLinkIds.push(link._id);
        continue;
      }

      const pairKey = `${link.cookbookId}:${link.recipeId}`;
      if (seenPairs.has(pairKey)) {
        duplicateLinkIds.push(link._id);
        continue;
      }

      seenPairs.add(pairKey);
    }

    if (!dryRun) {
      const linksToDelete = [...invalidLinkIds, ...duplicateLinkIds];
      await Promise.all(linksToDelete.map((linkId) => ctx.db.delete(linkId)));
    }

    return {
      scanned: links.length,
      deletedInvalid: invalidLinkIds.length,
      deletedDuplicates: duplicateLinkIds.length,
      remaining: links.length - invalidLinkIds.length - duplicateLinkIds.length,
    };
  },
});
