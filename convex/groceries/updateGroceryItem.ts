import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryItemDocumentValidator, grocerySectionValidator } from "../backend/validators";
import {
  classifyItemName,
  normalizeItemName,
  normalizeItemQuantity,
  normalizeItemUnit,
  requireOwnedGroceryItem,
} from "./_shared";

export const updateGroceryItem = mutation({
  args: {
    itemId: v.id("grocery_items"),
    name: v.optional(v.string()),
    quantity: v.optional(v.string()),
    unit: v.optional(v.string()),
    section: v.optional(grocerySectionValidator),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: groceryItemDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const now = args.clientUpdatedAt ?? Date.now();
    const { item } = await requireOwnedGroceryItem(ctx, args.itemId, userId);

    const nextName = args.name !== undefined ? normalizeItemName(args.name) : item.name;
    const classification = classifyItemName(nextName);
    const nextQuantity =
      args.quantity !== undefined ? normalizeItemQuantity(args.quantity) : item.quantity;
    const nextUnit = args.unit !== undefined ? normalizeItemUnit(args.unit) : item.unit;
    const nextSection = args.section ?? item.section;

    await ctx.db.patch(item._id, {
      name: nextName,
      normalizedName: classification.normalizedName,
      quantity: nextQuantity,
      unit: nextUnit,
      iconKey: classification.iconKey,
      section: nextSection,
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
