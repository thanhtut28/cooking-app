import { ConvexError } from "convex/values";

import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import type { GrocerySection } from "../backend/types";
import {
  buildMergeKey,
  classifyItemName,
  mergeItemQuantities,
  normalizeItemName,
  normalizeItemQuantity,
  normalizeItemUnit,
  resolveSection,
} from "./_shared";

interface UpsertItemInput {
  readonly listId: Id<"grocery_lists">;
  readonly name: string;
  readonly quantity?: string;
  readonly unit?: string;
  readonly section?: GrocerySection;
  readonly sourceRecipeId?: Id<"recipes">;
  readonly now: number;
}

function resolveStoredNormalizedName(item: Doc<"grocery_items">): string {
  if (item.normalizedName) {
    return item.normalizedName;
  }
  return classifyItemName(item.name).normalizedName;
}

export async function upsertItemInList(
  ctx: MutationCtx,
  input: UpsertItemInput
): Promise<{ item: Doc<"grocery_items">; merged: boolean }> {
  const name = normalizeItemName(input.name);
  const quantity = normalizeItemQuantity(input.quantity);
  const unit = normalizeItemUnit(input.unit);
  const classification = classifyItemName(name);
  const normalizedName = classification.normalizedName;
  const mergeKey = buildMergeKey(normalizedName, unit);

  const existingItems = await ctx.db
    .query("grocery_items")
    .withIndex("by_list", (q) => q.eq("listId", input.listId))
    .collect();

  const duplicate = existingItems.find((item) => {
    const itemMergeKey = buildMergeKey(
      resolveStoredNormalizedName(item),
      normalizeItemUnit(item.unit)
    );
    return itemMergeKey === mergeKey;
  });

  if (duplicate) {
    const merged = mergeItemQuantities({
      existingQuantity: duplicate.quantity,
      existingUnit: duplicate.unit,
      incomingQuantity: quantity,
      incomingUnit: unit,
    });

    await ctx.db.patch(duplicate._id, {
      name: duplicate.name,
      normalizedName: resolveStoredNormalizedName(duplicate),
      quantity: merged.quantity,
      unit: merged.unit,
      iconKey: duplicate.iconKey ?? classification.iconKey,
      section: duplicate.section,
      sourceRecipeId: duplicate.sourceRecipeId ?? input.sourceRecipeId,
      updatedAt: input.now,
    });

    const updated = await ctx.db.get(duplicate._id);
    if (!updated) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Grocery item not found.",
      });
    }

    return {
      item: updated,
      merged: true,
    };
  }

  const section = resolveSection(input.section, classification.section);
  const itemId = await ctx.db.insert("grocery_items", {
    listId: input.listId,
    name,
    normalizedName,
    quantity,
    unit,
    iconKey: classification.iconKey,
    section,
    isChecked: false,
    sourceRecipeId: input.sourceRecipeId,
    createdAt: input.now,
    updatedAt: input.now,
  });

  const inserted = await ctx.db.get(itemId);
  if (!inserted) {
    throw new ConvexError({
      code: "INTERNAL_ERROR",
      message: "Unable to create grocery item.",
    });
  }

  return {
    item: inserted,
    merged: false,
  };
}
