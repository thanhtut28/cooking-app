import { ConvexError, v } from "convex/values";

import type { Doc } from "../_generated/dataModel";
import { mutation } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import {
  buildMergeKey,
  classifyItemName,
  ensureActiveGroceryList,
  mergeItemQuantities,
  normalizeItemName,
  normalizeItemQuantity,
  normalizeItemUnit,
  resolveSection,
} from "./_shared";

function resolveStoredNormalizedName(item: Doc<"grocery_items">): string {
  if (item.normalizedName) {
    return item.normalizedName;
  }
  return classifyItemName(item.name).normalizedName;
}

export const addRecipeIngredientsToActiveList = mutation({
  args: {
    recipeId: v.id("recipes"),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: v.object({
    listId: v.id("grocery_lists"),
    addedCount: v.number(),
    mergedCount: v.number(),
    totalCount: v.number(),
  }),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const now = args.clientUpdatedAt ?? Date.now();
    const activeList = await ensureActiveGroceryList(ctx, userId, now);
    const recipe = await requireOwnedRecipe(ctx, args.recipeId, userId);

    const existingItems = await ctx.db
      .query("grocery_items")
      .withIndex("by_list", (q) => q.eq("listId", activeList._id))
      .collect();

    const itemIdByMergeKey = new Map<string, Doc<"grocery_items">["_id"]>();
    for (const item of existingItems) {
      itemIdByMergeKey.set(
        buildMergeKey(resolveStoredNormalizedName(item), normalizeItemUnit(item.unit)),
        item._id
      );
    }

    let addedCount = 0;
    let mergedCount = 0;

    for (const ingredient of recipe.ingredients) {
      const name = normalizeItemName(ingredient.name);
      const quantity = normalizeItemQuantity(ingredient.quantity);
      const unit = normalizeItemUnit(ingredient.unit);
      const classification = classifyItemName(name);
      const normalizedName = ingredient.normalizedName ?? classification.normalizedName;
      const section = resolveSection(ingredient.section, classification.section);
      const mergeKey = buildMergeKey(normalizedName, unit);
      const existingItemId = itemIdByMergeKey.get(mergeKey);

      if (existingItemId) {
        const existing = await ctx.db.get(existingItemId);
        if (!existing) {
          itemIdByMergeKey.delete(mergeKey);
          continue;
        }

        const merged = mergeItemQuantities({
          existingQuantity: existing.quantity,
          existingUnit: existing.unit,
          incomingQuantity: quantity,
          incomingUnit: unit,
        });

        await ctx.db.patch(existing._id, {
          quantity: merged.quantity,
          unit: merged.unit,
          updatedAt: now,
          sourceRecipeId: existing.sourceRecipeId ?? recipe._id,
        });
        mergedCount += 1;
        continue;
      }

      const itemId = await ctx.db.insert("grocery_items", {
        listId: activeList._id,
        name,
        normalizedName,
        quantity,
        unit,
        iconKey: ingredient.iconKey ?? classification.iconKey,
        section,
        isChecked: false,
        sourceRecipeId: recipe._id,
        createdAt: now,
        updatedAt: now,
      });

      const inserted = await ctx.db.get(itemId);
      if (!inserted) {
        throw new ConvexError({
          code: "INTERNAL_ERROR",
          message: "Unable to create grocery item.",
        });
      }

      itemIdByMergeKey.set(mergeKey, inserted._id);
      addedCount += 1;
    }

    return {
      listId: activeList._id,
      addedCount,
      mergedCount,
      totalCount: recipe.ingredients.length,
    };
  },
});
