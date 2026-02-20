import { v } from "convex/values";

import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryListSummaryValidator } from "../backend/validators";
import { normalizeGroceryListName } from "./_shared";

export const listUserGroceryLists = query({
  args: {},
  returns: v.array(groceryListSummaryValidator),
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);

    const lists = await ctx.db
      .query("grocery_lists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const activeListId =
      lists.find((list) => list.isActive)?._id ?? lists[0]?._id ?? null;

    const summaries = await Promise.all(
      lists.map(async (list) => {
        const items = await ctx.db
          .query("grocery_items")
          .withIndex("by_list", (q) => q.eq("listId", list._id))
          .collect();

        return {
          ...list,
          isActive: activeListId ? String(activeListId) === String(list._id) : false,
          normalizedName: list.normalizedName ?? normalizeGroceryListName(list.name),
          itemCount: items.length,
        };
      })
    );

    return summaries.sort(
      (left, right) =>
        Number(right.isActive) - Number(left.isActive) ||
        left.name.localeCompare(right.name)
    );
  },
});
