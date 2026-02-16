import { query } from "../_generated/server";
import { v } from "convex/values";

import { requireAppUserId, requireOwner } from "../backend/auth";
import { makeRecipeReadLayer } from "../backend/layers";
import { getRecipeProgram } from "../backend/programs/recipes";
import { runBackendEffect } from "../backend/runtime";
import { backendErrorToMessage } from "../backend/errors";
import { recipeDocumentOrNullValidator } from "../backend/validators";

export const getRecipe = query({
  args: { recipeId: v.id("recipes") },
  returns: recipeDocumentOrNullValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);

    const recipe = await runBackendEffect(
      getRecipeProgram(args.recipeId),
      makeRecipeReadLayer(ctx.db),
      backendErrorToMessage
    );

    if (!recipe) {
      return null;
    }

    requireOwner(recipe.createdBy, userId);
    return recipe;
  },
});
