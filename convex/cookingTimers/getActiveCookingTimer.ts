import { v } from "convex/values";

import { query } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { activeCookingTimerDocumentOrNullValidator } from "../backend/validators";

export const getActiveCookingTimer = query({
  args: {
    recipeId: v.id("recipes"),
  },
  returns: activeCookingTimerDocumentOrNullValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    await requireOwnedRecipe(ctx, args.recipeId, userId);

    const timers = await ctx.db
      .query("active_cooking_timers")
      .withIndex("by_user_recipe", (q) =>
        q.eq("userId", userId).eq("recipeId", args.recipeId)
      )
      .collect();

    if (timers.length === 0) {
      return null;
    }

    return timers.reduce((latest, current) =>
      current.updatedAt > latest.updatedAt ? current : latest
    );
  },
});
