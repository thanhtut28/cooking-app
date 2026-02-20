import { query } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { getCurrentUserStreakSingleton } from "../backend/singletons";
import { achievementProgressListValidator } from "../backend/validators";

type MetricBag = Record<string, number>;

function buildMetrics(
  stats:
    | {
        uniqueSavedRecipeCount: number;
        uniqueCompletedRecipeCount: number;
        activeDayCount: number;
      }
    | null,
  streak: Doc<"streaks"> | null,
  completedRecipes: Doc<"recipes">[],
): MetricBag {
  const bakeryCompletedRecipeCount = completedRecipes.filter((recipe) =>
    recipe.ingredients.some((ingredient) => ingredient.section === "bakery"),
  ).length;
  const uniqueCuisineCount = new Set(
    completedRecipes
      .map((recipe) => recipe.cuisineType?.trim())
      .filter((value): value is string => Boolean(value)),
  ).size;

  return {
    streak_days: streak?.currentStreak ?? 0,
    unique_completed_recipes: stats?.uniqueCompletedRecipeCount ?? 0,
    active_days: stats?.activeDayCount ?? 0,
    unique_saved_recipes: stats?.uniqueSavedRecipeCount ?? 0,
    bakery_completed_recipes: bakeryCompletedRecipeCount,
    unique_cuisines_completed: uniqueCuisineCount,
  };
}

async function getCompletedRecipes(
  ctx: QueryCtx,
  userId: Id<"users">,
) {
  const completionEvents = await ctx.db
    .query("gamification_events")
    .withIndex("by_user_type", (q) => q.eq("userId", userId).eq("eventType", "recipe_completed"))
    .collect();
  const recipeIds = Array.from(
    new Set(
      completionEvents
        .map((event) => event.recipeId)
        .filter((recipeId): recipeId is Id<"recipes"> => Boolean(recipeId)),
    ),
  );
  const recipes = await Promise.all(recipeIds.map((recipeId) => ctx.db.get(recipeId)));
  return recipes.filter((recipe): recipe is Doc<"recipes"> => recipe !== null);
}

export const getUserProgress = query({
  args: {},
  returns: achievementProgressListValidator,
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);

    const [achievementCatalog, earnedRows, streakRows, completedRecipes] = await Promise.all([
      ctx.db.query("achievements").collect(),
      ctx.db
        .query("user_achievements")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("user_gamification_stats")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      getCompletedRecipes(ctx, userId),
    ]);

    const streak = await getCurrentUserStreakSingleton(ctx, userId);
    const [latestStats] = [...streakRows].sort((a, b) => b._creationTime - a._creationTime);
    const metrics = buildMetrics(latestStats ?? null, streak, completedRecipes);

    const earnedByAchievementId = new Map(
      earnedRows.map((row) => [String(row.achievementId), row]),
    );

    const progress = achievementCatalog.map((achievement) => {
      const earned = earnedByAchievementId.get(String(achievement._id));
      const requirementType = achievement.requirement.type;
      const threshold = achievement.requirement.threshold;
      const value = metrics[requirementType] ?? 0;
      return {
        achievementId: achievement._id,
        name: achievement.name,
        description: achievement.description,
        category: achievement.category,
        requirementType,
        threshold,
        progress: Math.min(value, threshold),
        unlocked: value >= threshold,
        earnedAt: earned?.earnedAt,
        claimed: earned?.claimed,
      };
    });

    progress.sort((a, b) => {
      if (a.unlocked !== b.unlocked) {
        return a.unlocked ? -1 : 1;
      }
      if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
      }
      return a.threshold - b.threshold;
    });

    return progress;
  },
});
