import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { cookbookDocumentValidator } from "../backend/validators";
import { normalizeCookbookKey, validateCookbookName } from "./_shared";

export const createCookbook = mutation({
  args: {
    name: v.string(),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: cookbookDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const name = validateCookbookName(args.name);
    const normalizedName = normalizeCookbookKey(name);

    const existing = await ctx.db
      .query("cookbooks")
      .withIndex("by_user_name", (q) =>
        q.eq("userId", userId).eq("normalizedName", normalizedName)
      )
      .first();

    if (existing) {
      throw new ConvexError({
        code: "ALREADY_EXISTS",
        message: "Cookbook name already exists.",
      });
    }

    const now = args.clientUpdatedAt ?? Date.now();
    const cookbookId = await ctx.db.insert("cookbooks", {
      name,
      normalizedName,
      userId,
      createdAt: now,
      updatedAt: now,
    });

    const cookbook = await ctx.db.get(cookbookId);
    if (!cookbook) {
      throw new ConvexError({
        code: "INTERNAL_ERROR",
        message: "Unable to create cookbook.",
      });
    }

    return cookbook;
  },
});
