import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryListDocumentValidator } from "../backend/validators";
import {
  normalizeGroceryListName,
  validateGroceryListName,
} from "./_shared";

export const createGroceryList = mutation({
  args: {
    name: v.string(),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: groceryListDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const now = args.clientUpdatedAt ?? Date.now();
    const name = validateGroceryListName(args.name);
    const normalizedName = normalizeGroceryListName(name);

    const existingLists = await ctx.db
      .query("grocery_lists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const hasDuplicateName = existingLists.some(
      (list) =>
        (list.normalizedName ?? normalizeGroceryListName(list.name)) === normalizedName
    );
    if (hasDuplicateName) {
      throw new ConvexError({
        code: "ALREADY_EXISTS",
        message: "A grocery list with this name already exists.",
      });
    }

    const hasActiveList = existingLists.some((list) => list.isActive);

    const listId = await ctx.db.insert("grocery_lists", {
      name,
      normalizedName,
      userId,
      isActive: existingLists.length === 0 || !hasActiveList,
      updatedAt: now,
    });

    const created = await ctx.db.get(listId);
    if (!created) {
      throw new ConvexError({
        code: "INTERNAL_ERROR",
        message: "Unable to create grocery list.",
      });
    }

    return created;
  },
});
