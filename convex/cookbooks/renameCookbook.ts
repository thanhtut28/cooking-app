import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId, requireOwnedCookbook } from "../backend/auth";
import { cookbookDocumentValidator } from "../backend/validators";
import { normalizeCookbookKey, validateCookbookName } from "./_shared";

export const renameCookbook = mutation({
  args: {
    cookbookId: v.id("cookbooks"),
    name: v.string(),
  },
  returns: cookbookDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const cookbook = await requireOwnedCookbook(ctx, args.cookbookId, userId);
    const name = validateCookbookName(args.name);
    const normalizedName = normalizeCookbookKey(name);

    const existing = await ctx.db
      .query("cookbooks")
      .withIndex("by_user_name", (q) =>
        q.eq("userId", userId).eq("normalizedName", normalizedName)
      )
      .first();

    if (existing && String(existing._id) !== String(cookbook._id)) {
      throw new ConvexError({
        code: "ALREADY_EXISTS",
        message: "Cookbook name already exists.",
      });
    }

    await ctx.db.patch(cookbook._id, {
      name,
      normalizedName,
      updatedAt: Date.now(),
    });

    const updated = await ctx.db.get(cookbook._id);
    if (!updated) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Cookbook not found.",
      });
    }

    return updated;
  },
});
