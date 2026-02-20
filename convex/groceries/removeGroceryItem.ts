import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { requireOwnedGroceryItem } from "./_shared";

export const removeGroceryItem = mutation({
  args: {
    itemId: v.id("grocery_items"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const { item } = await requireOwnedGroceryItem(ctx, args.itemId, userId);
    await ctx.db.delete(item._id);
    return null;
  },
});
