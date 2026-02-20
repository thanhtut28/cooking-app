import { ConvexError } from "convex/values";

import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { requireOwner } from "../backend/auth";
import { classifyIngredientNameForCatalog } from "../backend/services/ingredientClassifier";
import type { GrocerySection } from "../backend/types";

type GroceryReadContext = Pick<QueryCtx | MutationCtx, "db">;
type GroceryWriteContext = Pick<MutationCtx, "db">;

export const DEFAULT_GROCERY_LIST_NAME = "My Groceries";

export const GROCERY_SECTION_ORDER: ReadonlyArray<GrocerySection> = [
  "produce",
  "dairy",
  "meat",
  "seafood",
  "seasoning",
  "bakery",
  "pantry",
  "frozen",
  "uncategorized",
];

const SECTION_ORDER_LOOKUP = new Map(
  GROCERY_SECTION_ORDER.map((section, index) => [section, index] as const)
);

export function normalizeGroceryListName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function validateGroceryListName(rawName: string): string {
  const name = rawName.trim().replace(/\s+/g, " ");
  if (!name) {
    throw new ConvexError({
      code: "INVALID_ARGUMENT",
      message: "List name cannot be empty.",
    });
  }
  if (name.length > 64) {
    throw new ConvexError({
      code: "INVALID_ARGUMENT",
      message: "List name is too long.",
    });
  }
  return name;
}

export function normalizeItemName(rawName: string): string {
  const normalized = rawName.trim().replace(/\s+/g, " ");
  if (!normalized) {
    throw new ConvexError({
      code: "INVALID_ARGUMENT",
      message: "Item name cannot be empty.",
    });
  }
  if (normalized.length > 120) {
    throw new ConvexError({
      code: "INVALID_ARGUMENT",
      message: "Item name is too long.",
    });
  }
  return normalized;
}

export function normalizeItemUnit(unit: string | undefined): string | undefined {
  const normalized = unit?.trim().toLowerCase();
  return normalized ? normalized : undefined;
}

export function normalizeItemQuantity(quantity: string | undefined): string {
  const normalized = quantity?.trim();
  return normalized ? normalized : "1";
}

export function classifyItemName(name: string) {
  return classifyIngredientNameForCatalog(name);
}

export function resolveSection(
  section: GrocerySection | undefined,
  fallback: GrocerySection
): GrocerySection {
  const resolved = section ?? fallback;
  return resolved === "other" ? "uncategorized" : resolved;
}

export function buildMergeKey(normalizedName: string, unit: string | undefined): string {
  return `${normalizedName}::${unit ?? ""}`;
}

function parseQuantityValue(quantity: string): number | null {
  const value = quantity.trim();
  if (!value) {
    return null;
  }

  if (/^\d+(?:\.\d+)?$/.test(value)) {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  const mixedFractionMatch = value.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedFractionMatch) {
    const whole = Number.parseInt(mixedFractionMatch[1], 10);
    const numerator = Number.parseInt(mixedFractionMatch[2], 10);
    const denominator = Number.parseInt(mixedFractionMatch[3], 10);
    if (denominator === 0) {
      return null;
    }
    return whole + numerator / denominator;
  }

  const fractionMatch = value.match(/^(\d+)\/(\d+)$/);
  if (fractionMatch) {
    const numerator = Number.parseInt(fractionMatch[1], 10);
    const denominator = Number.parseInt(fractionMatch[2], 10);
    if (denominator === 0) {
      return null;
    }
    return numerator / denominator;
  }

  return null;
}

function formatQuantityValue(quantity: number): string {
  if (Number.isInteger(quantity)) {
    return String(quantity);
  }

  const rounded = Math.round(quantity * 100) / 100;
  return String(rounded).replace(/\.?0+$/, "");
}

function appendQuantity(existing: string, incoming: string, incomingUnit: string | undefined): string {
  const suffix = incomingUnit ? `${incoming} ${incomingUnit}` : incoming;
  if (!existing) {
    return suffix;
  }
  return `${existing} + ${suffix}`;
}

export function mergeItemQuantities(input: {
  existingQuantity: string;
  existingUnit: string | undefined;
  incomingQuantity: string;
  incomingUnit: string | undefined;
}): { quantity: string; unit: string | undefined } {
  const existingQuantity = normalizeItemQuantity(input.existingQuantity);
  const incomingQuantity = normalizeItemQuantity(input.incomingQuantity);
  const existingUnit = normalizeItemUnit(input.existingUnit);
  const incomingUnit = normalizeItemUnit(input.incomingUnit);

  if (existingUnit === incomingUnit) {
    const existingNumeric = parseQuantityValue(existingQuantity);
    const incomingNumeric = parseQuantityValue(incomingQuantity);
    if (existingNumeric !== null && incomingNumeric !== null) {
      return {
        quantity: formatQuantityValue(existingNumeric + incomingNumeric),
        unit: existingUnit,
      };
    }
    if (existingQuantity === incomingQuantity) {
      return {
        quantity: existingQuantity,
        unit: existingUnit,
      };
    }
    return {
      quantity: appendQuantity(existingQuantity, incomingQuantity, undefined),
      unit: existingUnit,
    };
  }

  if (!existingUnit && incomingUnit) {
    return {
      quantity: appendQuantity(existingQuantity, incomingQuantity, incomingUnit),
      unit: existingUnit,
    };
  }

  return {
    quantity: appendQuantity(existingQuantity, incomingQuantity, incomingUnit),
    unit: existingUnit ?? incomingUnit,
  };
}

export function compareGroceryItems(
  left: Doc<"grocery_items">,
  right: Doc<"grocery_items">
): number {
  if (left.isChecked !== right.isChecked) {
    return left.isChecked ? 1 : -1;
  }

  const leftSection = left.section === "other" ? "uncategorized" : left.section;
  const rightSection = right.section === "other" ? "uncategorized" : right.section;
  const leftSectionOrder = SECTION_ORDER_LOOKUP.get(leftSection) ?? Number.MAX_SAFE_INTEGER;
  const rightSectionOrder = SECTION_ORDER_LOOKUP.get(rightSection) ?? Number.MAX_SAFE_INTEGER;
  if (leftSectionOrder !== rightSectionOrder) {
    return leftSectionOrder - rightSectionOrder;
  }

  return left.name.localeCompare(right.name);
}

export async function requireOwnedGroceryList(
  ctx: GroceryReadContext,
  listId: Id<"grocery_lists">,
  authenticatedUserId: Id<"users">
): Promise<Doc<"grocery_lists">> {
  const list = await ctx.db.get(listId);
  if (!list) {
    throw new ConvexError({
      code: "NOT_FOUND",
      message: "Grocery list not found.",
    });
  }

  requireOwner(list.userId, authenticatedUserId);
  return list;
}

export async function requireOwnedGroceryItem(
  ctx: GroceryReadContext,
  itemId: Id<"grocery_items">,
  authenticatedUserId: Id<"users">
): Promise<{ item: Doc<"grocery_items">; list: Doc<"grocery_lists"> }> {
  const item = await ctx.db.get(itemId);
  if (!item) {
    throw new ConvexError({
      code: "NOT_FOUND",
      message: "Grocery item not found.",
    });
  }

  const list = await ctx.db.get(item.listId);
  if (!list) {
    throw new ConvexError({
      code: "NOT_FOUND",
      message: "Grocery list not found.",
    });
  }

  requireOwner(list.userId, authenticatedUserId);
  return { item, list };
}

export async function ensureActiveGroceryList(
  ctx: GroceryWriteContext,
  userId: Id<"users">,
  now: number
): Promise<Doc<"grocery_lists">> {
  const activeList = await ctx.db
    .query("grocery_lists")
    .withIndex("by_user_active", (q) => q.eq("userId", userId).eq("isActive", true))
    .first();

  if (activeList) {
    return activeList;
  }

  const existingLists = await ctx.db
    .query("grocery_lists")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();

  if (existingLists.length > 0) {
    const fallbackList = existingLists[0];
    await ctx.db.patch(fallbackList._id, {
      isActive: true,
      updatedAt: now,
    });
    const refreshed = await ctx.db.get(fallbackList._id);
    if (refreshed) {
      return refreshed;
    }
  }

  const listId = await ctx.db.insert("grocery_lists", {
    name: DEFAULT_GROCERY_LIST_NAME,
    normalizedName: normalizeGroceryListName(DEFAULT_GROCERY_LIST_NAME),
    userId,
    isActive: true,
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
}
