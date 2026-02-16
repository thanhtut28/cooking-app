import { mutation } from "../_generated/server";
import { v } from "convex/values";

import { requireAppUserId } from "../backend/auth";
import { makeRecipeWriteLayer } from "../backend/layers";
import { saveRecipeProgram } from "../backend/programs/recipes";
import { runBackendEffect } from "../backend/runtime";
import { backendErrorToMessage } from "../backend/errors";
import { saveRecipeArgs } from "../backend/validators";

export const saveRecipe = mutation({
  args: saveRecipeArgs,
  returns: v.id("recipes"),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);

    return runBackendEffect(
      saveRecipeProgram(args, userId),
      makeRecipeWriteLayer(ctx.db),
      backendErrorToMessage
    );
  },
});
