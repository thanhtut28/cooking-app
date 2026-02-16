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
    await requireOwnedRecipe(ctx, args.recipeId, userId);

    return runBackendEffect(
      updateRecipePreferredServingsProgram(args.recipeId, args.preferredServings),
      makeRecipeNutritionLayer(ctx.db),
      backendErrorToMessage
    );
  },
});
