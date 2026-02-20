import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { gamificationProcessingResultValidator } from "../backend/validators";
import { processGamificationEvent } from "./_core";

export const recordRecipeCompleted = mutation({
  args: {
    recipeId: v.id("recipes"),
    timezone: v.optional(v.string()),
    source: v.optional(v.string()),
    clientEventId: v.optional(v.string()),
    cookSessionStartedAt: v.optional(v.number()),
    occurredAt: v.optional(v.number()),
  },
  returns: gamificationProcessingResultValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    await requireOwnedRecipe(ctx, args.recipeId, userId);

    return processGamificationEvent(ctx, {
      userId,
      actionType: "cook_session_completed",
      recipeId: args.recipeId,
      timezone: args.timezone,
      source: args.source ?? "full_cook_finish",
      clientEventId: args.clientEventId,
      cookSessionStartedAt: args.cookSessionStartedAt,
      occurredAt: args.occurredAt,
    });
  },
});
