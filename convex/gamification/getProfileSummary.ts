import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { gamificationProfileSummaryValidator } from "../backend/validators";
import { getGamificationStatsSnapshot } from "./_core";
import { getLevelTitle } from "../../lib/gamification/progression";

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

    const [{ stats, streak }, skillProgressRows] = await Promise.all([
      getGamificationStatsSnapshot(ctx, userId),
      ctx.db
        .query("user_skill_progress")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
    ]);
    const level = user.level ?? 1;
    const skillProgress = [...skillProgressRows].sort(
      (a, b) => b._creationTime - a._creationTime,
    )[0];

    return {
      xp: user.xp ?? 0,
      level,
      levelTitle: getLevelTitle(level),
      nextLevelXp: xpForNextLevel(level),
      currentStreak: streak?.currentStreak ?? 0,
      longestStreak: streak?.longestStreak ?? 0,
      activeDayCount: stats?.activeDayCount ?? 0,
      uniqueSavedRecipeCount: stats?.uniqueSavedRecipeCount ?? 0,
      uniqueCompletedRecipeCount: stats?.uniqueCompletedRecipeCount ?? 0,
      totalRecipesSaved: user.totalRecipesSaved ?? 0,
      totalRecipesCompleted: user.totalRecipesCompleted ?? 0,
      knifeLevel: skillProgress?.knifeLevel ?? 1,
      heatLevel: skillProgress?.heatLevel ?? 1,
      flavorLevel: skillProgress?.flavorLevel ?? 1,
      knifeXp: skillProgress?.knifeXp ?? 0,
      heatXp: skillProgress?.heatXp ?? 0,
      flavorXp: skillProgress?.flavorXp ?? 0,
      hasMilestoneMascotUnlocked: stats?.hasMilestoneMascotUnlocked ?? false,
      lastActiveDate: stats?.lastActiveDate,
      lastCompletionDate: stats?.lastCompletionDate,
      timezone: user.timezone,
    };
  },
});
