import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";

export const clearActiveCookingTimer = mutation({
  args: {
    recipeId: v.id("recipes"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    await requireOwnedRecipe(ctx, args.recipeId, userId);

    const timers = await ctx.db
      .query("active_cooking_timers")
      .withIndex("by_user_recipe", (q) =>
        q.eq("userId", userId).eq("recipeId", args.recipeId)
      )
      .collect();

    await Promise.all(timers.map((timer) => ctx.db.delete(timer._id)));
    return null;
  },
});
