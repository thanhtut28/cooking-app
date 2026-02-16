import { query } from "../_generated/server";
import { v } from "convex/values";

import { requireAppUserId } from "../backend/auth";
import { makeRecipeReadLayer } from "../backend/layers";
import { listUserRecipesProgram } from "../backend/programs/recipes";
import { runBackendEffect } from "../backend/runtime";
import { backendErrorToMessage } from "../backend/errors";
import { recipeDocumentValidator } from "../backend/validators";

export const listUserRecipes = query({
  args: {},
  returns: v.array(recipeDocumentValidator),
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);

    return runBackendEffect(
      listUserRecipesProgram(userId),
      makeRecipeReadLayer(ctx.db),
      backendErrorToMessage
    );
  },
});
