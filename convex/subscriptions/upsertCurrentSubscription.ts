import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { upsertCurrentUserSubscriptionSingleton } from "../backend/singletons";
import {
  subscriptionDocumentValidator,
  subscriptionPlatformValidator,
  subscriptionStatusValidator,
  subscriptionTierValidator,
} from "../backend/validators";

export const upsertCurrentSubscription = mutation({
  args: {
    tier: subscriptionTierValidator,
    status: subscriptionStatusValidator,
    platform: v.optional(subscriptionPlatformValidator),
    platformReceipt: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
    aiGenerationsUsedThisWeek: v.number(),
    weekResetAt: v.number(),
  },
  returns: subscriptionDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    return upsertCurrentUserSubscriptionSingleton(ctx, userId, args);
  },
});
