import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryItemDocumentValidator } from "../backend/validators";
import { requireOwnedGroceryItem } from "./_shared";

export const toggleGroceryItemChecked = mutation({
  args: {
    itemId: v.id("grocery_items"),
    isChecked: v.boolean(),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: groceryItemDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const now = args.clientUpdatedAt ?? Date.now();
    const { item } = await requireOwnedGroceryItem(ctx, args.itemId, userId);

    if (item.isChecked === args.isChecked) {
      return item;
    }

    await ctx.db.patch(item._id, {
      isChecked: args.isChecked,
      updatedAt: now,
    });

    const updated = await ctx.db.get(item._id);
    if (!updated) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Grocery item not found.",
      });
    }

    return updated;
  },
});
