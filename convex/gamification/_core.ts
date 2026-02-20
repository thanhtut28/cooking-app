import { ConvexError } from "convex/values";

import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import {
  ACHIEVEMENT_SEEDS,
  type AchievementMetricType,
  MASCOT_UNLOCK_RULES,
  XP_REWARDS,
} from "./_constants";
import {
  getCurrentUserStreakSingleton,
  upsertCurrentUserStreakSingleton,
} from "../backend/singletons";

type GamificationContext = Pick<MutationCtx, "db">;
type GamificationReadContext = Pick<QueryCtx, "db">;

type ActionEventType = "recipe_saved" | "cook_session_completed";
type EventType = ActionEventType | "recipe_completed" | "daily_active";

type ProcessGamificationEventInput = {
  userId: Id<"users">;
  actionType: ActionEventType;
  recipeId: Id<"recipes">;
  occurredAt?: number;
  timezone?: string;
  source?: string;
  clientEventId?: string;
  cookSessionStartedAt?: number;
};

export type GamificationProcessingResult = {
  accepted: boolean;
  eventType: ActionEventType;
  xpDelta: number;
  totalXp: number;
  level: number;
  leveledUp: boolean;
  streakCurrent: number;
  streakLongest: number;
  activeDayRecorded: boolean;
  uniqueSavedRecipeCount: number;
  uniqueCompletedRecipeCount: number;
  activeDayCount: number;
  unlockedAchievementIds: Id<"achievements">[];
  unlockedAchievementNames: string[];
  mascotUnlocked: boolean;
  unlockedMascotId: Id<"mascots"> | null;
  localDate: string;
  timezone: string;
};

type MetricBag = Record<AchievementMetricType, number>;

type GamificationEventMetadata = {
  source?: string;
  clientEventId?: string;
  xpDelta?: number;
};

type StatsDocument = Doc<"user_gamification_stats">;

function computeLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1);
}

function toLocalDate(occurredAt: number, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(occurredAt));
  } catch {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(occurredAt));
  }
}

function resolveTimezone(candidate: string | undefined, fallback: string): string {
  const nextTimezone = candidate?.trim();
  if (!nextTimezone) {
    return fallback;
  }

  try {
    new Intl.DateTimeFormat("en-US", { timeZone: nextTimezone }).format(new Date());
    return nextTimezone;
  } catch {
    return fallback;
  }
}

function parseLocalDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function diffCalendarDays(previous: string, next: string): number {
  const previousDate = parseLocalDate(previous);
  const nextDate = parseLocalDate(next);
  const dayMs = 24 * 60 * 60 * 1000;
  return Math.floor((nextDate.getTime() - previousDate.getTime()) / dayMs);
}

async function findEventByIdempotency(
  ctx: GamificationContext,
  idempotencyKey: string,
): Promise<Doc<"gamification_events"> | null> {
  return ctx.db
    .query("gamification_events")
    .withIndex("by_idempotency", (q) => q.eq("idempotencyKey", idempotencyKey))
    .first();
}

async function getUniqueRecipeEvent(
  ctx: GamificationContext,
  userId: Id<"users">,
  recipeId: Id<"recipes">,
  eventType: "recipe_saved" | "recipe_completed",
): Promise<Doc<"gamification_events"> | null> {
  return ctx.db
    .query("gamification_events")
    .withIndex("by_user_recipe_type", (q) =>
      q.eq("userId", userId).eq("recipeId", recipeId).eq("eventType", eventType),
    )
    .first();
}

async function insertEvent(
  ctx: GamificationContext,
  input: {
    userId: Id<"users">;
    eventType: EventType;
    recipeId?: Id<"recipes">;
    occurredAt: number;
    localDate: string;
    timezone: string;
    idempotencyKey: string;
    metadata?: GamificationEventMetadata;
  },
): Promise<Id<"gamification_events">> {
  return ctx.db.insert("gamification_events", {
    userId: input.userId,
    eventType: input.eventType,
    recipeId: input.recipeId,
    occurredAt: input.occurredAt,
    localDate: input.localDate,
    timezone: input.timezone,
    idempotencyKey: input.idempotencyKey,
    metadata: input.metadata,
  });
}

async function getOrCreateUserGamificationStats(
  ctx: GamificationContext,
  userId: Id<"users">,
): Promise<StatsDocument> {
  const rows = await ctx.db
    .query("user_gamification_stats")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();

  if (rows.length === 0) {
    const createdId = await ctx.db.insert("user_gamification_stats", {
      userId,
      uniqueSavedRecipeCount: 0,
      uniqueCompletedRecipeCount: 0,
      activeDayCount: 0,
      hasMilestoneMascotUnlocked: false,
    });
    const created = await ctx.db.get(createdId);
    if (!created) {
      throw new ConvexError({
        code: "INTERNAL_ERROR",
        message: "Unable to initialize gamification stats.",
      });
    }
    return created;
  }

  const sorted = [...rows].sort((a, b) => b._creationTime - a._creationTime);
  const [latest, ...duplicates] = sorted;
  if (duplicates.length > 0) {
    await Promise.all(duplicates.map((row) => ctx.db.delete(row._id)));
  }
  return latest;
}

async function getCompletedRecipeDocuments(
  ctx: GamificationContext,
  userId: Id<"users">,
): Promise<Doc<"recipes">[]> {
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

async function ensureAchievementCatalog(
  ctx: GamificationContext,
): Promise<Map<string, Doc<"achievements">>> {
  const existing = await ctx.db.query("achievements").collect();
  const byName = new Map(existing.map((row) => [row.name, row]));

  for (const seed of ACHIEVEMENT_SEEDS) {
    if (byName.has(seed.name)) {
      continue;
    }

    const insertedId = await ctx.db.insert("achievements", {
      name: seed.name,
      description: seed.description,
      category: seed.category,
      requirement: seed.requirement,
    });
    const inserted = await ctx.db.get(insertedId);
    if (inserted) {
      byName.set(seed.name, inserted);
    }
  }

  return byName;
}

async function evaluateAchievements(
  ctx: GamificationContext,
  input: {
    userId: Id<"users">;
    metrics: MetricBag;
  },
): Promise<{ unlockedIds: Id<"achievements">[]; unlockedNames: string[] }> {
  const catalogByName = await ensureAchievementCatalog(ctx);
  const earned = await ctx.db
    .query("user_achievements")
    .withIndex("by_user", (q) => q.eq("userId", input.userId))
    .collect();

  const earnedSet = new Set(earned.map((row) => String(row.achievementId)));
  const unlockedIds: Id<"achievements">[] = [];
  const unlockedNames: string[] = [];
  const now = Date.now();

  for (const seed of ACHIEVEMENT_SEEDS) {
    const achievement = catalogByName.get(seed.name);
    if (!achievement) {
      continue;
    }

    if (earnedSet.has(String(achievement._id))) {
      continue;
    }

    const progress = input.metrics[seed.requirement.type] ?? 0;
    if (progress < seed.requirement.threshold) {
      continue;
    }

    await ctx.db.insert("user_achievements", {
      userId: input.userId,
      achievementId: achievement._id,
      earnedAt: now,
      claimed: false,
    });
    unlockedIds.push(achievement._id);
    unlockedNames.push(achievement.name);
  }

  return { unlockedIds, unlockedNames };
}

async function maybeUnlockMilestoneMascot(
  ctx: GamificationContext,
  input: {
    userId: Id<"users">;
    user: Doc<"users">;
    stats: StatsDocument;
    occurredAt: number;
  },
): Promise<{ unlocked: boolean; mascotId: Id<"mascots"> | null }> {
  if (input.stats.hasMilestoneMascotUnlocked) {
    return { unlocked: false, mascotId: null };
  }

  if (
    input.stats.uniqueCompletedRecipeCount < MASCOT_UNLOCK_RULES.minUniqueCompletedRecipes ||
    input.stats.activeDayCount < MASCOT_UNLOCK_RULES.minActiveDays
  ) {
    return { unlocked: false, mascotId: null };
  }

  const mascots = await ctx.db.query("mascots").collect();
  const defaultUnlockCandidate =
    mascots
      .filter((mascot) => !mascot.isSeasonal && mascot.isRecalibrationEligible)
      .sort((a, b) => a._creationTime - b._creationTime)[0] ??
    mascots.sort((a, b) => a._creationTime - b._creationTime)[0];

  if (!defaultUnlockCandidate) {
    await ctx.db.patch(input.stats._id, {
      hasMilestoneMascotUnlocked: true,
    });
    return { unlocked: false, mascotId: null };
  }

  const existingOwnership = await ctx.db
    .query("user_mascots")
    .withIndex("by_user_mascot", (q) =>
      q.eq("userId", input.userId).eq("mascotId", defaultUnlockCandidate._id),
    )
    .first();

  if (!existingOwnership) {
    await ctx.db.insert("user_mascots", {
      userId: input.userId,
      mascotId: defaultUnlockCandidate._id,
      earnedAt: input.occurredAt,
      unlockReason: "milestone",
      seasonTag: defaultUnlockCandidate.seasonTag,
    });
  }

  const userPatch: Partial<Doc<"users">> = {};
  if (!input.user.currentMascotId) {
    userPatch.currentMascotId = defaultUnlockCandidate._id;
  }
  if (Object.keys(userPatch).length > 0) {
    await ctx.db.patch(input.user._id, userPatch);
  }

  await ctx.db.patch(input.stats._id, {
    hasMilestoneMascotUnlocked: true,
  });

  return { unlocked: true, mascotId: defaultUnlockCandidate._id };
}

function buildMetrics(
  stats: StatsDocument,
  streak: Doc<"streaks"> | null,
  completedRecipes: Doc<"recipes">[],
): MetricBag {
  const bakeryCompletedRecipeCount = completedRecipes.filter((recipe) =>
    recipe.ingredients.some((ingredient) => ingredient.section === "bakery"),
  ).length;
  const cuisineCount = new Set(
    completedRecipes
      .map((recipe) => recipe.cuisineType?.trim())
      .filter((cuisineType): cuisineType is string => Boolean(cuisineType)),
  ).size;

  return {
    streak_days: streak?.currentStreak ?? 0,
    unique_completed_recipes: stats.uniqueCompletedRecipeCount,
    active_days: stats.activeDayCount,
    unique_saved_recipes: stats.uniqueSavedRecipeCount,
    bakery_completed_recipes: bakeryCompletedRecipeCount,
    unique_cuisines_completed: cuisineCount,
  };
}

function toActionIdempotencyKey(
  input: ProcessGamificationEventInput,
  occurredAt: number,
): string {
  if (input.actionType === "recipe_saved") {
    return `recipe_saved:${String(input.userId)}:${String(input.recipeId)}`;
  }

  if (input.clientEventId) {
    return `cook_session_completed:${String(input.userId)}:${input.clientEventId}`;
  }

  return `cook_session_completed:${String(input.userId)}:${String(input.recipeId)}:${occurredAt}`;
}

async function buildCurrentSnapshot(
  ctx: GamificationContext,
  input: {
    user: Doc<"users">;
    actionType: ActionEventType;
    localDate: string;
    timezone: string;
  },
): Promise<GamificationProcessingResult> {
  const stats = await getOrCreateUserGamificationStats(ctx, input.user._id);
  const streak = await getCurrentUserStreakSingleton(ctx, input.user._id);

  return {
    accepted: false,
    eventType: input.actionType,
    xpDelta: 0,
    totalXp: input.user.xp,
    level: input.user.level,
    leveledUp: false,
    streakCurrent: streak?.currentStreak ?? 0,
    streakLongest: streak?.longestStreak ?? 0,
    activeDayRecorded: false,
    uniqueSavedRecipeCount: stats.uniqueSavedRecipeCount,
    uniqueCompletedRecipeCount: stats.uniqueCompletedRecipeCount,
    activeDayCount: stats.activeDayCount,
    unlockedAchievementIds: [],
    unlockedAchievementNames: [],
    mascotUnlocked: false,
    unlockedMascotId: null,
    localDate: input.localDate,
    timezone: input.timezone,
  };
}

export async function processGamificationEvent(
  ctx: GamificationContext,
  input: ProcessGamificationEventInput,
): Promise<GamificationProcessingResult> {
  const user = await ctx.db.get(input.userId);
  if (!user) {
    throw new ConvexError({
      code: "PROFILE_NOT_FOUND",
      message: "User profile not found.",
    });
  }

  const fallbackTimezone = user.timezone ?? "UTC";
  const resolvedTimezone = resolveTimezone(input.timezone, fallbackTimezone);
  const occurredAt = input.occurredAt ?? Date.now();
  const localDate = toLocalDate(occurredAt, resolvedTimezone);

  const actionIdempotencyKey = toActionIdempotencyKey(input, occurredAt);
  const duplicateActionEvent = await findEventByIdempotency(ctx, actionIdempotencyKey);
  if (duplicateActionEvent) {
    return buildCurrentSnapshot(ctx, {
      user,
      actionType: input.actionType,
      localDate,
      timezone: resolvedTimezone,
    });
  }

  const recipe = await ctx.db.get(input.recipeId);
  if (!recipe || recipe.createdBy !== input.userId) {
    throw new ConvexError({
      code: "UNAUTHORIZED",
      message: "You can only record progress for your own recipes.",
    });
  }

  const stats = await getOrCreateUserGamificationStats(ctx, input.userId);
  let nextStats: StatsDocument = stats;
  let xpDelta = 0;
  let uniqueSavedAdded = false;
  let uniqueCompletedAdded = false;

  if (input.actionType === "recipe_saved") {
    const existingUniqueSave = await getUniqueRecipeEvent(
      ctx,
      input.userId,
      input.recipeId,
      "recipe_saved",
    );
    uniqueSavedAdded = !existingUniqueSave;
    if (uniqueSavedAdded) {
      xpDelta += XP_REWARDS.recipeSavedFirstTime;
    }
  }

  if (input.actionType === "cook_session_completed") {
    const existingUniqueCompletion = await getUniqueRecipeEvent(
      ctx,
      input.userId,
      input.recipeId,
      "recipe_completed",
    );
    uniqueCompletedAdded = !existingUniqueCompletion;
    if (uniqueCompletedAdded) {
      xpDelta += XP_REWARDS.recipeCompletedFirstTime;
    }
  }

  await insertEvent(ctx, {
    userId: input.userId,
    eventType: input.actionType,
    recipeId: input.recipeId,
    occurredAt,
    localDate,
    timezone: resolvedTimezone,
    idempotencyKey: actionIdempotencyKey,
    metadata: {
      source: input.source,
      clientEventId: input.clientEventId,
      xpDelta,
    },
  });

  if (uniqueCompletedAdded) {
    const uniqueCompletionIdempotency = `recipe_completed:${String(input.userId)}:${String(input.recipeId)}`;
    await insertEvent(ctx, {
      userId: input.userId,
      eventType: "recipe_completed",
      recipeId: input.recipeId,
      occurredAt,
      localDate,
      timezone: resolvedTimezone,
      idempotencyKey: uniqueCompletionIdempotency,
      metadata: {
        source: input.source,
        clientEventId: input.clientEventId,
        xpDelta: XP_REWARDS.recipeCompletedFirstTime,
      },
    });
  }

  if (input.actionType === "cook_session_completed") {
    await ctx.db.insert("cook_sessions", {
      userId: input.userId,
      recipeId: input.recipeId,
      startedAt: input.cookSessionStartedAt ?? occurredAt,
      completedAt: occurredAt,
      xpEarned: xpDelta,
      rating: undefined,
    });
  }

  const dailyActiveIdempotency = `daily_active:${String(input.userId)}:${localDate}`;
  const existingDailyActive = await findEventByIdempotency(ctx, dailyActiveIdempotency);
  const activeDayRecorded = !existingDailyActive;

  if (activeDayRecorded) {
    await insertEvent(ctx, {
      userId: input.userId,
      eventType: "daily_active",
      occurredAt,
      localDate,
      timezone: resolvedTimezone,
      idempotencyKey: dailyActiveIdempotency,
      metadata: {
        source: input.actionType,
      },
    });
  }

  const statsPatch: Partial<StatsDocument> = {};
  if (uniqueSavedAdded) {
    statsPatch.uniqueSavedRecipeCount = nextStats.uniqueSavedRecipeCount + 1;
  }
  if (uniqueCompletedAdded) {
    statsPatch.uniqueCompletedRecipeCount = nextStats.uniqueCompletedRecipeCount + 1;
    statsPatch.lastCompletionDate = localDate;
  }
  if (activeDayRecorded) {
    statsPatch.activeDayCount = nextStats.activeDayCount + 1;
    statsPatch.lastActiveDate = localDate;
  }

  if (Object.keys(statsPatch).length > 0) {
    await ctx.db.patch(nextStats._id, statsPatch);
    const reloaded = await ctx.db.get(nextStats._id);
    if (!reloaded) {
      throw new ConvexError({
        code: "INTERNAL_ERROR",
        message: "Unable to reload gamification stats.",
      });
    }
    nextStats = reloaded;
  }

  const currentStreak = await getCurrentUserStreakSingleton(ctx, input.userId);
  let nextStreak = currentStreak;

  if (activeDayRecorded) {
    const freezesRemaining = currentStreak?.freezesRemaining ?? 0;
    let streakCurrent = currentStreak?.currentStreak ?? 0;
    let streakLongest = currentStreak?.longestStreak ?? 0;
    const previousDate = currentStreak?.lastCookDate;

    if (!previousDate) {
      streakCurrent = 1;
      streakLongest = Math.max(streakLongest, streakCurrent);
    } else {
      const dayDiff = diffCalendarDays(previousDate, localDate);
      if (dayDiff === 1) {
        streakCurrent += 1;
        streakLongest = Math.max(streakLongest, streakCurrent);
      } else if (dayDiff > 1) {
        streakCurrent = 1;
      } else if (dayDiff < 0) {
        // Late, older event: keep the currently computed streak unchanged.
      }
    }

    nextStreak = await upsertCurrentUserStreakSingleton(ctx, input.userId, {
      currentStreak: streakCurrent,
      longestStreak: streakLongest,
      lastCookDate: localDate,
      freezesRemaining,
    });
  }

  const userPatch: Partial<Doc<"users">> = {
    lastGamificationAt: occurredAt,
  };
  if (!user.timezone && resolvedTimezone) {
    userPatch.timezone = resolvedTimezone;
  }

  const totalRecipesSavedBase = user.totalRecipesSaved ?? 0;
  const totalRecipesCompletedBase = user.totalRecipesCompleted ?? 0;
  if (uniqueSavedAdded) {
    userPatch.totalRecipesSaved = totalRecipesSavedBase + 1;
  }
  if (uniqueCompletedAdded) {
    userPatch.totalRecipesCompleted = totalRecipesCompletedBase + 1;
  }

  const currentXp = user.xp ?? 0;
  const currentLevel = user.level ?? 1;
  const totalXp = currentXp + xpDelta;
  const level = computeLevelFromXp(totalXp);
  const leveledUp = level > currentLevel;
  if (xpDelta > 0 || currentXp !== totalXp) {
    userPatch.xp = totalXp;
  }
  if (currentLevel !== level) {
    userPatch.level = level;
  }

  if (Object.keys(userPatch).length > 0) {
    await ctx.db.patch(user._id, userPatch);
  }

  const mascotUnlock = await maybeUnlockMilestoneMascot(ctx, {
    userId: input.userId,
    user: { ...user, ...userPatch },
    stats: nextStats,
    occurredAt,
  });

  if (mascotUnlock.unlocked) {
    const refreshedStats = await ctx.db.get(nextStats._id);
    if (refreshedStats) {
      nextStats = refreshedStats;
    }
  }

  const completedRecipeDocuments = await getCompletedRecipeDocuments(ctx, input.userId);
  const metrics = buildMetrics(nextStats, nextStreak, completedRecipeDocuments);
  const achievementResult = await evaluateAchievements(ctx, {
    userId: input.userId,
    metrics,
  });

  return {
    accepted: true,
    eventType: input.actionType,
    xpDelta,
    totalXp,
    level,
    leveledUp,
    streakCurrent: nextStreak?.currentStreak ?? 0,
    streakLongest: nextStreak?.longestStreak ?? 0,
    activeDayRecorded,
    uniqueSavedRecipeCount: nextStats.uniqueSavedRecipeCount,
    uniqueCompletedRecipeCount: nextStats.uniqueCompletedRecipeCount,
    activeDayCount: nextStats.activeDayCount,
    unlockedAchievementIds: achievementResult.unlockedIds,
    unlockedAchievementNames: achievementResult.unlockedNames,
    mascotUnlocked: mascotUnlock.unlocked,
    unlockedMascotId: mascotUnlock.mascotId,
    localDate,
    timezone: resolvedTimezone,
  };
}

export async function getOrCreateGamificationStats(
  ctx: GamificationContext,
  userId: Id<"users">,
): Promise<StatsDocument> {
  return getOrCreateUserGamificationStats(ctx, userId);
}

export function getLevelFromXp(xp: number): number {
  return computeLevelFromXp(xp);
}

export async function getGamificationStatsSnapshot(
  ctx: GamificationReadContext,
  userId: Id<"users">,
) {
  const [stats, streak] = await Promise.all([
    ctx.db
      .query("user_gamification_stats")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect(),
    getCurrentUserStreakSingleton(ctx, userId),
  ]);

  const [latestStats] = [...stats].sort((a, b) => b._creationTime - a._creationTime);
  return {
    stats: latestStats ?? null,
    streak,
  };
}
