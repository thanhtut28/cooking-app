import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryListDocumentValidator } from "../backend/validators";
import { requireOwnedGroceryList } from "./_shared";

export const setActiveGroceryList = mutation({
  args: {
    listId: v.id("grocery_lists"),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: groceryListDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const now = args.clientUpdatedAt ?? Date.now();
    const targetList = await requireOwnedGroceryList(ctx, args.listId, userId);

    const userLists = await ctx.db
      .query("grocery_lists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    await Promise.all(
      userLists.map((list) =>
        ctx.db.patch(list._id, {
          isActive: String(list._id) === String(targetList._id),
          updatedAt: now,
        })
      )
    );

    const updated = await ctx.db.get(targetList._id);
    if (!updated) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Grocery list not found.",
      });
    }
    return updated;
  },
});
