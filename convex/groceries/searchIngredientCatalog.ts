import { v } from "convex/values";

import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { searchIngredientCatalog as searchCatalog } from "../backend/services/ingredientClassifier";
import { ingredientCatalogSuggestionValidator } from "../backend/validators";

export const searchIngredientCatalog = query({
  args: {
    query: v.string(),
    limit: v.optional(v.number()),
  },
  returns: v.array(ingredientCatalogSuggestionValidator),
  handler: async (ctx, args) => {
    await requireAppUserId(ctx);
    const limit = Math.max(1, Math.min(args.limit ?? 20, 50));
    return Array.from(searchCatalog(args.query, limit), (entry) => ({
      canonicalName: entry.canonicalName,
      iconKey: entry.iconKey,
      section: entry.section,
      aliases: [...entry.aliases],
      matchSource: entry.matchSource,
      matchText: entry.matchText,
    }));
  },
});
