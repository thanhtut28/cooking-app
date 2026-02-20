import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { mascotRecalibrationResultValidator } from "../backend/validators";
import { MASCOT_UNLOCK_RULES } from "./_constants";
import { getOrCreateGamificationStats } from "./_core";

function isMascotAvailableNow(
  mascot: {
    isSeasonal: boolean;
    availableFrom?: number;
    availableUntil?: number;
  },
  now: number,
): boolean {
  if (!mascot.isSeasonal) {
    return true;
  }

  if (mascot.availableFrom !== undefined && now < mascot.availableFrom) {
    return false;
  }

  if (mascot.availableUntil !== undefined && now > mascot.availableUntil) {
    return false;
  }

  return true;
}

export const recalibrateMascot = mutation({
  args: {
    targetMascotId: v.id("mascots"),
  },
  returns: mascotRecalibrationResultValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new ConvexError({
        code: "PROFILE_NOT_FOUND",
        message: "User profile not found.",
      });
    }

    const stats = await getOrCreateGamificationStats(ctx, userId);
    const now = Date.now();
    const lastRecalibratedAt = stats.monthlyMascotRecalibrateAt;

    if (
      lastRecalibratedAt !== undefined &&
      now - lastRecalibratedAt < MASCOT_UNLOCK_RULES.monthlyRecalibrationWindowMs
    ) {
      throw new ConvexError({
        code: "RATE_LIMITED",
        message: "Mascot recalibration is available once every 30 days.",
      });
    }

    const targetMascot = await ctx.db.get(args.targetMascotId);
    if (!targetMascot) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Mascot not found.",
      });
    }

    if (!isMascotAvailableNow(targetMascot, now)) {
      throw new ConvexError({
        code: "OUT_OF_WINDOW",
        message: "This seasonal mascot is not available right now.",
      });
    }

    const existingOwnership = await ctx.db
      .query("user_mascots")
      .withIndex("by_user_mascot", (q) =>
        q.eq("userId", userId).eq("mascotId", targetMascot._id),
      )
      .first();

    let grantedOwnership = false;
    if (!existingOwnership) {
      if (!targetMascot.isSeasonal) {
        throw new ConvexError({
          code: "UNAUTHORIZED",
          message: "You can recalibrate only to mascots you own unless it is seasonal.",
        });
      }

      await ctx.db.insert("user_mascots", {
        userId,
        mascotId: targetMascot._id,
        earnedAt: now,
        unlockReason: "seasonal",
        seasonTag: targetMascot.seasonTag,
      });
      grantedOwnership = true;
    }

    await Promise.all([
      ctx.db.patch(userId, { currentMascotId: targetMascot._id }),
      ctx.db.patch(stats._id, { monthlyMascotRecalibrateAt: now }),
    ]);

    return {
      currentMascotId: targetMascot._id,
      nextAvailableAt: now + MASCOT_UNLOCK_RULES.monthlyRecalibrationWindowMs,
      grantedOwnership,
    };
  },
});
