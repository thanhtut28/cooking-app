import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryItemDocumentValidator } from "../backend/validators";
import { requireOwnedGroceryList } from "./_shared";
import { upsertItemInList } from "./_itemUpsert";

export const upsertGroceryItemFromCatalog = mutation({
  args: {
    listId: v.id("grocery_lists"),
    ingredientName: v.string(),
    quantity: v.optional(v.string()),
    unit: v.optional(v.string()),
    sourceRecipeId: v.optional(v.id("recipes")),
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
      name: args.ingredientName,
      quantity: args.quantity,
      unit: args.unit,
      sourceRecipeId: args.sourceRecipeId,
      now,
    });
  },
});
