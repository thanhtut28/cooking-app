import { ConvexError } from "convex/values";

import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type SingletonQueryContext = Pick<QueryCtx, "db">;
type SingletonMutationContext = Pick<MutationCtx, "db">;

function sortByNewest<T extends { _creationTime: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => b._creationTime - a._creationTime);
}

async function dedupeUserRows(
  ctx: SingletonMutationContext,
  rows: Array<{ _id: Id<"streaks"> | Id<"subscriptions"> }>,
  keepId: string
) {
  const duplicateRows = rows.filter((row) => String(row._id) !== keepId);
  if (duplicateRows.length === 0) {
    return;
  }

  await Promise.all(duplicateRows.map((row) => ctx.db.delete(row._id)));
}

export interface UpsertStreakInput {
  readonly currentStreak: number;
  readonly longestStreak: number;
  readonly lastCookDate?: string;
  readonly freezesRemaining: number;
}

export interface UpsertSubscriptionInput {
  readonly tier: "free" | "premium";
  readonly status: "active" | "cancelled" | "expired";
  readonly platform?: "ios" | "android";
  readonly platformReceipt?: string;
  readonly expiresAt?: number;
  readonly aiGenerationsUsedThisWeek: number;
  readonly weekResetAt: number;
}

export async function getCurrentUserStreakSingleton(
  ctx: SingletonQueryContext,
  userId: Id<"users">
): Promise<Doc<"streaks"> | null> {
  const rows = await ctx.db
    .query("streaks")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();

  const [latest] = sortByNewest(rows);
  return latest ?? null;
}

export async function getCurrentUserSubscriptionSingleton(
  ctx: SingletonQueryContext,
  userId: Id<"users">
): Promise<Doc<"subscriptions"> | null> {
  const rows = await ctx.db
    .query("subscriptions")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();

  const [latest] = sortByNewest(rows);
  return latest ?? null;
}

export async function upsertCurrentUserStreakSingleton(
  ctx: SingletonMutationContext,
  userId: Id<"users">,
  input: UpsertStreakInput
): Promise<Doc<"streaks">> {
  const rows = await ctx.db
    .query("streaks")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();
  const [latest] = sortByNewest(rows);

  if (!latest) {
    const createdId = await ctx.db.insert("streaks", {
      userId,
      currentStreak: input.currentStreak,
      longestStreak: input.longestStreak,
      lastCookDate: input.lastCookDate,
      freezesRemaining: input.freezesRemaining,
    });
    const created = await ctx.db.get(createdId);
    if (!created) {
      throw new ConvexError({
        code: "INTERNAL_ERROR",
        message: "Unable to create streak record.",
      });
    }
    return created;
  }

  await ctx.db.patch(latest._id, {
    currentStreak: input.currentStreak,
    longestStreak: input.longestStreak,
    lastCookDate: input.lastCookDate,
    freezesRemaining: input.freezesRemaining,
  });
  await dedupeUserRows(ctx, rows, String(latest._id));

  const updated = await ctx.db.get(latest._id);
  if (!updated) {
    throw new ConvexError({
      code: "INTERNAL_ERROR",
      message: "Unable to update streak record.",
    });
  }
  return updated;
}

export async function upsertCurrentUserSubscriptionSingleton(
  ctx: SingletonMutationContext,
  userId: Id<"users">,
  input: UpsertSubscriptionInput
): Promise<Doc<"subscriptions">> {
  const rows = await ctx.db
    .query("subscriptions")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();
  const [latest] = sortByNewest(rows);

  if (!latest) {
    const createdId = await ctx.db.insert("subscriptions", {
      userId,
      tier: input.tier,
      status: input.status,
      platform: input.platform,
      platformReceipt: input.platformReceipt,
      expiresAt: input.expiresAt,
      aiGenerationsUsedThisWeek: input.aiGenerationsUsedThisWeek,
      weekResetAt: input.weekResetAt,
    });
    const created = await ctx.db.get(createdId);
    if (!created) {
      throw new ConvexError({
        code: "INTERNAL_ERROR",
        message: "Unable to create subscription record.",
      });
    }
    return created;
  }

  await ctx.db.patch(latest._id, {
    tier: input.tier,
    status: input.status,
    platform: input.platform,
    platformReceipt: input.platformReceipt,
    expiresAt: input.expiresAt,
    aiGenerationsUsedThisWeek: input.aiGenerationsUsedThisWeek,
    weekResetAt: input.weekResetAt,
  });
  await dedupeUserRows(ctx, rows, String(latest._id));

  const updated = await ctx.db.get(latest._id);
  if (!updated) {
    throw new ConvexError({
      code: "INTERNAL_ERROR",
      message: "Unable to update subscription record.",
    });
  }
  return updated;
}
