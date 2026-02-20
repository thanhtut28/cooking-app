import { mutation } from "../_generated/server";
import { v } from "convex/values";

import { requireAppUserId } from "../backend/auth";
import { makeRecipeWriteLayer } from "../backend/layers";
import { saveRecipeProgram } from "../backend/programs/recipes";
import { runBackendEffect } from "../backend/runtime";
import { backendErrorToMessage } from "../backend/errors";
import { saveRecipeArgs } from "../backend/validators";
import { processGamificationEvent } from "../gamification/_core";

export const saveRecipe = mutation({
  args: saveRecipeArgs,
  returns: v.id("recipes"),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const { clientTimezone, ...recipeInput } = args;

    const recipeId = await runBackendEffect(
      saveRecipeProgram(recipeInput, userId),
      makeRecipeWriteLayer(ctx.db),
      backendErrorToMessage
    );

    await processGamificationEvent(ctx, {
      userId,
      actionType: "recipe_saved",
      recipeId,
      timezone: clientTimezone,
      source: "recipe_saved",
    });

    return recipeId;
  },
});
