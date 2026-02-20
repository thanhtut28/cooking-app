import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryListDocumentValidator } from "../backend/validators";
import {
  normalizeGroceryListName,
  requireOwnedGroceryList,
  validateGroceryListName,
} from "./_shared";

export const renameGroceryList = mutation({
  args: {
    listId: v.id("grocery_lists"),
    name: v.string(),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: groceryListDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const now = args.clientUpdatedAt ?? Date.now();
    const list = await requireOwnedGroceryList(ctx, args.listId, userId);
    const name = validateGroceryListName(args.name);
    const normalizedName = normalizeGroceryListName(name);

    const userLists = await ctx.db
      .query("grocery_lists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const hasDuplicateName = userLists.some(
      (candidate) =>
        String(candidate._id) !== String(list._id) &&
        (candidate.normalizedName ?? normalizeGroceryListName(candidate.name)) ===
          normalizedName
    );

    if (hasDuplicateName) {
      throw new ConvexError({
        code: "ALREADY_EXISTS",
        message: "A grocery list with this name already exists.",
      });
    }

    await ctx.db.patch(list._id, {
      name,
      normalizedName,
      updatedAt: now,
    });

    const updated = await ctx.db.get(list._id);
    if (!updated) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Grocery list not found.",
      });
    }
    return updated;
  },
});
