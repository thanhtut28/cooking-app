import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { gamificationProcessingResultValidator } from "../backend/validators";
import { processGamificationEvent } from "./_core";

export const recordRecipeSaved = mutation({
  args: {
    recipeId: v.id("recipes"),
    timezone: v.optional(v.string()),
    source: v.optional(v.string()),
    occurredAt: v.optional(v.number()),
  },
  returns: gamificationProcessingResultValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    await requireOwnedRecipe(ctx, args.recipeId, userId);

    return processGamificationEvent(ctx, {
      userId,
      actionType: "recipe_saved",
      recipeId: args.recipeId,
      timezone: args.timezone,
      source: args.source ?? "recipe_saved",
      occurredAt: args.occurredAt,
    });
  },
});
