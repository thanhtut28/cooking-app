import { ConvexError, v } from "convex/values";

import type { Doc, Id } from "../_generated/dataModel";
import { mutation, type MutationCtx } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { stepInteractionResultValidator } from "../backend/validators";
import { getLevelFromXp } from "./_core";
import {
  buildStepEnhancement,
  getLevelTitle,
  getSkillLevelFromXp,
  splitSkillXp,
} from "../../lib/gamification/progression";

const NO_CHECKLIST_ITEM_ID = "__none__";
const DAILY_RECIPE_MICRO_XP_CAP = 120;
const REPEAT_RECIPE_WINDOW_MS = 24 * 60 * 60 * 1000;
const REPEAT_RECIPE_MULTIPLIER = 0.65;
const MIN_INTERACTION_INTERVAL_MS = 320;

type StepInteractionType = "checklist_complete" | "timer_complete";

function resolveTimezone(candidate: string | undefined, fallback: string): string {
  const timezone = candidate?.trim();
  if (!timezone) {
    return fallback;
  }

  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(new Date());
    return timezone;
  } catch {
    return fallback;
  }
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

async function getOrCreateSkillProgress(
  ctx: Pick<MutationCtx, "db">,
  userId: Id<"users">,
): Promise<Doc<"user_skill_progress">> {
  const rows = await ctx.db
    .query("user_skill_progress")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();

  if (rows.length === 0) {
    const now = Date.now();
    const createdId = await ctx.db.insert("user_skill_progress", {
      userId,
      knifeXp: 0,
      heatXp: 0,
      flavorXp: 0,
      knifeLevel: 1,
      heatLevel: 1,
      flavorLevel: 1,
      updatedAt: now,
    });
    const created = await ctx.db.get(createdId);
    if (!created) {
      throw new ConvexError({
        code: "INTERNAL_ERROR",
        message: "Could not initialize skill progress.",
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

async function getOrCreateDailyCapEntry(
  ctx: Pick<MutationCtx, "db">,
  input: {
    userId: Id<"users">;
    recipeId: Id<"recipes">;
    localDate: string;
  },
): Promise<Doc<"recipe_daily_xp_caps">> {
  const existing = await ctx.db
    .query("recipe_daily_xp_caps")
    .withIndex("by_user_recipe_date", (q) =>
      q
        .eq("userId", input.userId)
        .eq("recipeId", input.recipeId)
        .eq("localDate", input.localDate),
    )
    .first();

  if (existing) {
    return existing;
  }

  const now = Date.now();
  const createdId = await ctx.db.insert("recipe_daily_xp_caps", {
    userId: input.userId,
    recipeId: input.recipeId,
    localDate: input.localDate,
    microXpAwarded: 0,
    updatedAt: now,
  });
  const created = await ctx.db.get(createdId);
  if (!created) {
    throw new ConvexError({
      code: "INTERNAL_ERROR",
      message: "Could not initialize recipe daily XP cap.",
    });
  }
  return created;
}

async function findMostRecentRecipeCompletion(
  ctx: Pick<MutationCtx, "db">,
  userId: Id<"users">,
  recipeId: Id<"recipes">,
): Promise<Doc<"gamification_events"> | null> {
  const latestCompletions = await ctx.db
    .query("gamification_events")
    .withIndex("by_user_type", (q) => q.eq("userId", userId).eq("eventType", "recipe_completed"))
    .order("desc")
    .take(25);

  return (
    latestCompletions.find(
      (event) => String(event.recipeId) === String(recipeId),
    ) ?? null
  );
}

function toEventType(interactionType: StepInteractionType) {
  return interactionType === "checklist_complete"
    ? "step_checklist_completed"
    : "step_timer_completed";
}

function computeBaseXp(input: {
  interactionType: StepInteractionType;
}): number {
  const randomRange = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  if (input.interactionType === "checklist_complete") {
    return randomRange(1, 10);
  }
  return randomRange(4, 10);
}

export const recordStepInteraction = mutation({
  args: {
    recipeId: v.id("recipes"),
    clientSessionId: v.string(),
    stepIndex: v.number(),
    interactionType: v.union(v.literal("checklist_complete"), v.literal("timer_complete")),
    checklistItemId: v.optional(v.string()),
    timezone: v.optional(v.string()),
    occurredAt: v.optional(v.number()),
    clientEventId: v.optional(v.string()),
  },
  returns: stepInteractionResultValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const recipe = await requireOwnedRecipe(ctx, args.recipeId, userId);
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new ConvexError({
        code: "PROFILE_NOT_FOUND",
        message: "User profile not found.",
      });
    }

    const fallbackTimezone = user.timezone ?? "UTC";
    const occurredAt = args.occurredAt ?? Date.now();
    const timezone = resolveTimezone(args.timezone, fallbackTimezone);
    const localDate = toLocalDate(occurredAt, timezone);

    const stepIndex = Math.floor(args.stepIndex);
    const step = recipe.steps[stepIndex];
    if (!step) {
      throw new ConvexError({
        code: "INVALID_ARGUMENT",
        message: "Step index is out of bounds.",
      });
    }

    const checklistItemId = args.checklistItemId?.trim() || NO_CHECKLIST_ITEM_ID;
    const idempotencyTail =
      args.clientEventId?.trim() ||
      `${args.clientSessionId}:${stepIndex}:${args.interactionType}:${checklistItemId}`;
    const idempotencyKey = `step_interaction:${String(userId)}:${idempotencyTail}`;

    const duplicateReceipt = await ctx.db
      .query("cook_step_receipts")
      .withIndex("by_idempotency", (q) => q.eq("idempotencyKey", idempotencyKey))
      .first();

    const currentLevel = user.level ?? 1;
    const currentTotalXp = user.xp ?? 0;
    const baseSkillProgress = await getOrCreateSkillProgress(ctx, userId);

    if (duplicateReceipt) {
      return {
        accepted: false,
        xpDelta: 0,
        totalXp: currentTotalXp,
        level: currentLevel,
        levelTitle: getLevelTitle(currentLevel),
        leveledUp: false,
        skillXpDelta: { knife: 0, heat: 0, flavor: 0 },
        skillLevels: {
          knife: baseSkillProgress.knifeLevel,
          heat: baseSkillProgress.heatLevel,
          flavor: baseSkillProgress.flavorLevel,
        },
        skillLevelUps: [],
        flavorDelta: 0,
        textureDelta: 0,
        guardApplied: "duplicate_event",
        localDate,
        timezone,
      };
    }

    const priorStepReward = await ctx.db
      .query("cook_step_receipts")
      .withIndex("by_user_session_step_item", (q) =>
        q
          .eq("userId", userId)
          .eq("clientSessionId", args.clientSessionId)
          .eq("stepIndex", stepIndex)
          .eq("checklistItemId", checklistItemId),
      )
      .first();

    if (priorStepReward) {
      return {
        accepted: false,
        xpDelta: 0,
        totalXp: currentTotalXp,
        level: currentLevel,
        levelTitle: getLevelTitle(currentLevel),
        leveledUp: false,
        skillXpDelta: { knife: 0, heat: 0, flavor: 0 },
        skillLevels: {
          knife: baseSkillProgress.knifeLevel,
          heat: baseSkillProgress.heatLevel,
          flavor: baseSkillProgress.flavorLevel,
        },
        skillLevelUps: [],
        flavorDelta: 0,
        textureDelta: 0,
        guardApplied: "already_rewarded",
        localDate,
        timezone,
      };
    }

    const latestReceipt = await ctx.db
      .query("cook_step_receipts")
      .withIndex("by_user_time", (q) => q.eq("userId", userId))
      .order("desc")
      .first();

    if (latestReceipt && occurredAt - latestReceipt.occurredAt < MIN_INTERACTION_INTERVAL_MS) {
      return {
        accepted: false,
        xpDelta: 0,
        totalXp: currentTotalXp,
        level: currentLevel,
        levelTitle: getLevelTitle(currentLevel),
        leveledUp: false,
        skillXpDelta: { knife: 0, heat: 0, flavor: 0 },
        skillLevels: {
          knife: baseSkillProgress.knifeLevel,
          heat: baseSkillProgress.heatLevel,
          flavor: baseSkillProgress.flavorLevel,
        },
        skillLevelUps: [],
        flavorDelta: 0,
        textureDelta: 0,
        guardApplied: "throttled",
        localDate,
        timezone,
      };
    }

    const enhancement = buildStepEnhancement(step, stepIndex);
    const baseXp = computeBaseXp({
      interactionType: args.interactionType,
    });

    const dailyCapEntry = await getOrCreateDailyCapEntry(ctx, {
      userId,
      recipeId: args.recipeId,
      localDate,
    });

    const recentCompletion = await findMostRecentRecipeCompletion(ctx, userId, args.recipeId);
    const repeatMultiplier =
      recentCompletion && occurredAt - recentCompletion.occurredAt < REPEAT_RECIPE_WINDOW_MS
        ? REPEAT_RECIPE_MULTIPLIER
        : 1;

    let scaledXp = Math.floor(baseXp * repeatMultiplier);
    if (baseXp > 0 && repeatMultiplier > 0 && scaledXp === 0) {
      scaledXp = 1;
    }

    const capRemaining = Math.max(0, DAILY_RECIPE_MICRO_XP_CAP - dailyCapEntry.microXpAwarded);
    const xpDelta = Math.max(0, Math.min(capRemaining, scaledXp));
    const skillXpDelta = splitSkillXp(xpDelta, enhancement.skillWeights);

    const nextKnifeXp = baseSkillProgress.knifeXp + skillXpDelta.knife;
    const nextHeatXp = baseSkillProgress.heatXp + skillXpDelta.heat;
    const nextFlavorXp = baseSkillProgress.flavorXp + skillXpDelta.flavor;

    const nextSkillLevels = {
      knife: getSkillLevelFromXp(nextKnifeXp),
      heat: getSkillLevelFromXp(nextHeatXp),
      flavor: getSkillLevelFromXp(nextFlavorXp),
    };
    const skillLevelUps: string[] = [];
    if (nextSkillLevels.knife > baseSkillProgress.knifeLevel) skillLevelUps.push("knife");
    if (nextSkillLevels.heat > baseSkillProgress.heatLevel) skillLevelUps.push("heat");
    if (nextSkillLevels.flavor > baseSkillProgress.flavorLevel) skillLevelUps.push("flavor");

    const totalXp = currentTotalXp + xpDelta;
    const level = getLevelFromXp(totalXp);
    const leveledUp = level > currentLevel;
    const levelTitle = getLevelTitle(level);

    if (xpDelta > 0) {
      await ctx.db.patch(dailyCapEntry._id, {
        microXpAwarded: dailyCapEntry.microXpAwarded + xpDelta,
        updatedAt: occurredAt,
      });
    }

    await ctx.db.patch(baseSkillProgress._id, {
      knifeXp: nextKnifeXp,
      heatXp: nextHeatXp,
      flavorXp: nextFlavorXp,
      knifeLevel: nextSkillLevels.knife,
      heatLevel: nextSkillLevels.heat,
      flavorLevel: nextSkillLevels.flavor,
      updatedAt: occurredAt,
    });

    const userPatch: Partial<Doc<"users">> = {
      lastGamificationAt: occurredAt,
      xp: totalXp,
      level,
    };
    if (!user.timezone && timezone) {
      userPatch.timezone = timezone;
    }
    await ctx.db.patch(userId, userPatch);

    const flavorDelta = Math.max(1, Math.round(enhancement.flavorWeight / 2));
    const textureDelta = Math.max(1, Math.round(enhancement.textureWeight / 2));

    await ctx.db.insert("gamification_events", {
      userId,
      eventType: toEventType(args.interactionType),
      recipeId: args.recipeId,
      occurredAt,
      localDate,
      timezone,
      idempotencyKey,
      metadata: {
        source: "cook_step_interaction",
        clientEventId: args.clientEventId,
        xpDelta,
      },
    });

    await ctx.db.insert("cook_step_receipts", {
      userId,
      recipeId: args.recipeId,
      clientSessionId: args.clientSessionId,
      stepIndex,
      checklistItemId,
      interactionType: args.interactionType,
      occurredAt,
      localDate,
      timezone,
      idempotencyKey,
      xpAwarded: xpDelta,
      flavorDelta,
      textureDelta,
      skillXpDelta: skillXpDelta,
    });

    let guardApplied: string | undefined;
    if (capRemaining === 0) {
      guardApplied = "daily_cap_reached";
    } else if (repeatMultiplier < 1) {
      guardApplied = "repeat_recipe_multiplier";
    }

    return {
      accepted: true,
      xpDelta,
      totalXp,
      level,
      levelTitle,
      leveledUp,
      skillXpDelta,
      skillLevels: nextSkillLevels,
      skillLevelUps,
      flavorDelta,
      textureDelta,
      guardApplied,
      localDate,
      timezone,
    };
  },
});
