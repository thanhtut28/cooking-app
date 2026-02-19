import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { upsertCurrentUserStreakSingleton } from "../backend/singletons";
import { streakDocumentValidator } from "../backend/validators";

export const upsertCurrentStreak = mutation({
  args: {
    currentStreak: v.number(),
    longestStreak: v.number(),
    lastCookDate: v.optional(v.string()),
    freezesRemaining: v.number(),
  },
  returns: streakDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    return upsertCurrentUserStreakSingleton(ctx, userId, args);
  },
});
