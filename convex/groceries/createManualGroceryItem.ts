import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryItemDocumentValidator, grocerySectionValidator } from "../backend/validators";
import { requireOwnedGroceryList } from "./_shared";
import { upsertItemInList } from "./_itemUpsert";

export const createManualGroceryItem = mutation({
  args: {
    listId: v.id("grocery_lists"),
    name: v.string(),
    quantity: v.optional(v.string()),
    unit: v.optional(v.string()),
    section: v.optional(grocerySectionValidator),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: v.object({
    item: groceryItemDocumentValidator,
    merged: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const now = args.clientUpdatedAt ?? Date.now();
    await requireOwnedGroceryList(ctx, args.listId, userId);

    return upsertItemInList(ctx, {
      listId: args.listId,
      name: args.name,
      quantity: args.quantity,
      unit: args.unit,
      section: args.section,
      now,
    });
  },
});
