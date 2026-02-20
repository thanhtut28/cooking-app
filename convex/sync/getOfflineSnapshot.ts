import { query } from "../_generated/server";

import { requireAppUserId } from "../backend/auth";
import { getValidCookbookRecipeLinkEntities } from "../backend/relations";
import { listIngredientCatalog } from "../backend/services/ingredientClassifier";
import { offlineSnapshotValidator } from "../backend/validators";

export const getOfflineSnapshot = query({
  args: {},
  returns: offlineSnapshotValidator,
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);

    const [recipes, cookbooks, rawLinks, groceryLists, activeCookingTimers] =
      await Promise.all([
      ctx.db
        .query("recipes")
        .withIndex("by_user", (q) => q.eq("createdBy", userId))
        .order("desc")
        .collect(),
      ctx.db
        .query("cookbooks")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .order("desc")
        .collect(),
      ctx.db
        .query("cookbook_recipe_links")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("grocery_lists")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("active_cooking_timers")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ]);

    const groceryItemsByList = await Promise.all(
      groceryLists.map((list) =>
        ctx.db
          .query("grocery_items")
          .withIndex("by_list", (q) => q.eq("listId", list._id))
          .collect()
      )
    );
    const groceryItems = groceryItemsByList.flat();

    const cookbookRecipeLinks: typeof rawLinks = [];
    for (const link of rawLinks) {
      const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
      if (entities) {
        cookbookRecipeLinks.push(link);
      }
    }

    return {
      recipes,
      cookbooks,
      cookbookRecipeLinks,
      groceryLists,
      groceryItems,
      ingredientCatalog: listIngredientCatalog().map((entry) => ({
        canonicalName: entry.canonicalName,
        iconKey: entry.iconKey,
        section: entry.section,
        aliases: [...entry.aliases],
        keywords: [...entry.keywords],
      })),
      activeCookingTimers,
      pulledAt: Date.now(),
    };
  },
});
