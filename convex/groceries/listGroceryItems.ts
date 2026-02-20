import { v } from "convex/values";

import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryItemDocumentValidator } from "../backend/validators";
import { compareGroceryItems, requireOwnedGroceryList } from "./_shared";

export const listGroceryItems = query({
  args: {
    listId: v.optional(v.id("grocery_lists")),
  },
  returns: v.object({
    listId: v.optional(v.id("grocery_lists")),
    items: v.array(groceryItemDocumentValidator),
  }),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);

    const userLists = await ctx.db
      .query("grocery_lists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (userLists.length === 0) {
      return {
        listId: undefined,
        items: [],
      };
    }

    const listId =
      args.listId ??
      userLists.find((list) => list.isActive)?._id ??
      userLists[0]?._id;

    if (!listId) {
      return {
        listId: undefined,
        items: [],
      };
    }

    await requireOwnedGroceryList(ctx, listId, userId);

    const items = await ctx.db
      .query("grocery_items")
      .withIndex("by_list", (q) => q.eq("listId", listId))
      .collect();

    return {
      listId,
      items: [...items].sort(compareGroceryItems),
    };
  },
});
