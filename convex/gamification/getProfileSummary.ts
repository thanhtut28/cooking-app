import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { gamificationProfileSummaryValidator } from "../backend/validators";
import { getGamificationStatsSnapshot } from "./_core";

function xpForNextLevel(level: number): number {
  return Math.max(1, level * level * 100);
}

export const getProfileSummary = query({
  args: {},
  returns: gamificationProfileSummaryValidator,
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User profile missing.");
    }

    const { stats, streak } = await getGamificationStatsSnapshot(ctx, userId);
    const level = user.level ?? 1;

    return {
      xp: user.xp ?? 0,
      level,
      nextLevelXp: xpForNextLevel(level),
      currentStreak: streak?.currentStreak ?? 0,
      longestStreak: streak?.longestStreak ?? 0,
      activeDayCount: stats?.activeDayCount ?? 0,
      uniqueSavedRecipeCount: stats?.uniqueSavedRecipeCount ?? 0,
      uniqueCompletedRecipeCount: stats?.uniqueCompletedRecipeCount ?? 0,
      totalRecipesSaved: user.totalRecipesSaved ?? 0,
      totalRecipesCompleted: user.totalRecipesCompleted ?? 0,
      hasMilestoneMascotUnlocked: stats?.hasMilestoneMascotUnlocked ?? false,
      lastActiveDate: stats?.lastActiveDate,
      lastCompletionDate: stats?.lastCompletionDate,
      timezone: user.timezone,
    };
  },
});
