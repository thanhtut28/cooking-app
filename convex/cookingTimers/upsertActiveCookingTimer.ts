import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { cookingTimerStatusValidator } from "../backend/validators";

export const upsertActiveCookingTimer = mutation({
  args: {
    recipeId: v.id("recipes"),
    stepIndex: v.number(),
    timerStatus: cookingTimerStatusValidator,
    stepDurationSeconds: v.optional(v.number()),
    pausedRemainingSeconds: v.optional(v.number()),
    timerEndAtMs: v.optional(v.number()),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: v.id("active_cooking_timers"),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    await requireOwnedRecipe(ctx, args.recipeId, userId);

    const now = args.clientUpdatedAt ?? Date.now();
    const timers = await ctx.db
      .query("active_cooking_timers")
      .withIndex("by_user_recipe", (q) =>
        q.eq("userId", userId).eq("recipeId", args.recipeId)
      )
      .collect();

    if (timers.length > 0) {
      const sorted = [...timers].sort((a, b) => b.updatedAt - a.updatedAt);
      const [latestTimer, ...duplicateTimers] = sorted;

      await ctx.db.patch(latestTimer._id, {
        stepIndex: args.stepIndex,
        timerStatus: args.timerStatus,
        stepDurationSeconds: args.stepDurationSeconds,
        pausedRemainingSeconds: args.pausedRemainingSeconds,
        timerEndAtMs: args.timerEndAtMs,
        updatedAt: now,
      });

      await Promise.all(duplicateTimers.map((timer) => ctx.db.delete(timer._id)));
      return latestTimer._id;
    }

    return ctx.db.insert("active_cooking_timers", {
      userId,
      recipeId: args.recipeId,
      stepIndex: args.stepIndex,
      timerStatus: args.timerStatus,
      stepDurationSeconds: args.stepDurationSeconds,
      pausedRemainingSeconds: args.pausedRemainingSeconds,
      timerEndAtMs: args.timerEndAtMs,
      updatedAt: now,
    });
  },
});
