import { mutation } from "../_generated/server";

import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { backendErrorToMessage } from "../backend/errors";
import { makeRecipeNutritionLayer } from "../backend/layers";
import { updateRecipePreferredServingsProgram } from "../backend/programs/recipes";
import { runBackendEffect } from "../backend/runtime";
import {
  recipeDocumentValidator,
  updateRecipePreferredServingsArgs,
} from "../backend/validators";

export const updateRecipePreferredServings = mutation({
  args: updateRecipePreferredServingsArgs,
  returns: recipeDocumentValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const recipe = await requireOwnedRecipe(ctx, args.recipeId, userId);
    const recipeUpdatedAt = recipe.updatedAt ?? recipe._creationTime;
    const requestedUpdateAt = args.clientUpdatedAt ?? Date.now();

    // Last-write-wins guard for delayed offline writes.
    if (recipeUpdatedAt > requestedUpdateAt) {
      return recipe;
    }

    return runBackendEffect(
      updateRecipePreferredServingsProgram(args.recipeId, args.preferredServings),
      makeRecipeNutritionLayer(ctx.db),
      backendErrorToMessage
    );
  },
});
