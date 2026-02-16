import { mutation } from "../_generated/server";
import { v } from "convex/values";

import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { backendErrorToMessage } from "../backend/errors";
import { makeRecipeNutritionLayer } from "../backend/layers";
import { ensureRecipeNutritionProgram } from "../backend/programs/recipes";
import { runBackendEffect } from "../backend/runtime";
import { nutritionEstimateValidator } from "../backend/validators";

export const ensureRecipeNutrition = mutation({
  args: { recipeId: v.id("recipes") },
  returns: nutritionEstimateValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    await requireOwnedRecipe(ctx, args.recipeId, userId);

    return runBackendEffect(
      ensureRecipeNutritionProgram(args.recipeId),
      makeRecipeNutritionLayer(ctx.db),
      backendErrorToMessage
    );
  },
});
