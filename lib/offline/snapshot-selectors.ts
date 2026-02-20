import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { OfflineSnapshot } from "@/lib/offline/types";

export function getRecipeFromSnapshot(
  snapshot: OfflineSnapshot | null,
  recipeId: Id<"recipes">,
): Doc<"recipes"> | null {
  if (!snapshot) {
    return null;
  }

  return snapshot.recipes.find((recipe) => String(recipe._id) === String(recipeId)) ?? null;
}

export function listRecipeCookbooksFromSnapshot(
  snapshot: OfflineSnapshot | null,
  recipeId: Id<"recipes">,
): Doc<"cookbooks">[] {
  if (!snapshot) {
    return [];
  }

  const cookbookIds = new Set(
    snapshot.cookbookRecipeLinks
      .filter((link) => String(link.recipeId) === String(recipeId))
      .map((link) => String(link.cookbookId)),
  );

  return snapshot.cookbooks
    .filter((cookbook) => cookbookIds.has(String(cookbook._id)))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function listCookbookRecipesFromSnapshot(
  snapshot: OfflineSnapshot | null,
  cookbookId: Id<"cookbooks">,
): Doc<"recipes">[] {
  if (!snapshot) {
    return [];
  }

  const recipeIds = new Set(
    snapshot.cookbookRecipeLinks
      .filter((link) => String(link.cookbookId) === String(cookbookId))
      .map((link) => String(link.recipeId)),
  );

  return snapshot.recipes.filter((recipe) => recipeIds.has(String(recipe._id)));
}

export function getCookbooksWithCounts(
  snapshot: OfflineSnapshot | null,
): (Doc<"cookbooks"> & { recipeCount: number })[] {
  if (!snapshot) {
    return [];
  }

  const countByCookbookId = new Map<string, number>();
  for (const link of snapshot.cookbookRecipeLinks) {
    const key = String(link.cookbookId);
    countByCookbookId.set(key, (countByCookbookId.get(key) ?? 0) + 1);
  }

  return snapshot.cookbooks.map((cookbook) => ({
    ...cookbook,
    recipeCount: countByCookbookId.get(String(cookbook._id)) ?? 0,
  }));
}

export function getActiveCookingTimerFromSnapshot(
  snapshot: OfflineSnapshot | null,
  recipeId: Id<"recipes">,
): Doc<"active_cooking_timers"> | null {
  if (!snapshot) {
    return null;
  }

  const timers = snapshot.activeCookingTimers.filter(
    (timer) => String(timer.recipeId) === String(recipeId),
  );

  if (timers.length === 0) {
    return null;
  }

  return timers.reduce((latest, current) =>
    current.updatedAt > latest.updatedAt ? current : latest,
  );
}

export function listGroceryListsFromSnapshot(
  snapshot: OfflineSnapshot | null,
): Doc<"grocery_lists">[] {
  if (!snapshot) {
    return [];
  }

  return [...snapshot.groceryLists].sort(
    (left, right) =>
      Number(right.isActive) - Number(left.isActive) || left.name.localeCompare(right.name),
  );
}

export function getActiveGroceryListFromSnapshot(
  snapshot: OfflineSnapshot | null,
): Doc<"grocery_lists"> | null {
  if (!snapshot) {
    return null;
  }

  const active = snapshot.groceryLists.find((list) => list.isActive);
  if (active) {
    return active;
  }

  return snapshot.groceryLists[0] ?? null;
}

export function listGroceryItemsFromSnapshot(
  snapshot: OfflineSnapshot | null,
  listId: Id<"grocery_lists">,
): Doc<"grocery_items">[] {
  if (!snapshot) {
    return [];
  }

  return snapshot.groceryItems.filter((item) => String(item.listId) === String(listId));
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .join(" ")
    .trim();
}

export function searchIngredientCatalogFromSnapshot(
  snapshot: OfflineSnapshot | null,
  query: string,
  limit = 20,
): OfflineSnapshot["ingredientCatalog"] {
  if (!snapshot) {
    return [];
  }

  const needle = normalizeSearchText(query);
  const boundedLimit = Math.max(1, Math.min(limit, 50));
  if (!needle) {
    return snapshot.ingredientCatalog.slice(0, boundedLimit);
  }

  const ranked = snapshot.ingredientCatalog
    .map((entry) => {
      const canonical = normalizeSearchText(entry.canonicalName);
      const aliases = entry.aliases.map((alias) => normalizeSearchText(alias));

      const canonicalPrefix = canonical.startsWith(needle);
      const aliasPrefix = aliases.some((alias) => alias.startsWith(needle));
      const canonicalContains = canonical.includes(needle);
      const aliasContains = aliases.some((alias) => alias.includes(needle));

      let score = 0;
      if (canonicalPrefix) {
        score = 500;
      } else if (aliasPrefix) {
        score = 350;
      } else if (canonicalContains) {
        score = 260;
      } else if (aliasContains) {
        score = 210;
      }

      return {
        entry,
        score: score > 0 ? score - Math.min(canonical.length, 80) : 0,
      };
    })
    .filter((candidate) => candidate.score > 0);

  return ranked
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.entry.canonicalName.localeCompare(right.entry.canonicalName),
    )
    .slice(0, boundedLimit)
    .map((candidate) => candidate.entry);
}
