import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import {
  ensureActiveGroceryList,
  requireOwnedGroceryList,
} from "./_shared";

export const deleteGroceryList = mutation({
  args: {
    listId: v.id("grocery_lists"),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: v.object({
    deletedListId: v.id("grocery_lists"),
    nextActiveListId: v.id("grocery_lists"),
  }),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const now = args.clientUpdatedAt ?? Date.now();
    const list = await requireOwnedGroceryList(ctx, args.listId, userId);

    const items = await ctx.db
      .query("grocery_items")
      .withIndex("by_list", (q) => q.eq("listId", list._id))
      .collect();
    await Promise.all(items.map((item) => ctx.db.delete(item._id)));
    await ctx.db.delete(list._id);

    const remainingLists = await ctx.db
      .query("grocery_lists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (remainingLists.length === 0) {
      const nextActive = await ensureActiveGroceryList(ctx, userId, now);
      return {
        deletedListId: list._id,
        nextActiveListId: nextActive._id,
      };
    }

    let nextActiveListId =
      remainingLists.find((candidate) => candidate.isActive)?._id ?? remainingLists[0]._id;

    if (list.isActive) {
      nextActiveListId = remainingLists[0]._id;
      await Promise.all(
        remainingLists.map((candidate) =>
          ctx.db.patch(candidate._id, {
            isActive: String(candidate._id) === String(nextActiveListId),
            updatedAt: now,
          })
        )
      );
    }

    return {
      deletedListId: list._id,
      nextActiveListId,
    };
  },
});
