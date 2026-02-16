"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";

import { requireIdentity } from "../backend/auth";
import { backendErrorToMessage } from "../backend/errors";
import { recipeImportLayer } from "../backend/layers";
import { importRecipeFromUrlProgram } from "../backend/programs/recipes";
import { runBackendEffect } from "../backend/runtime";
import { parsedRecipeValidator } from "../backend/validators";

export const importFromUrl = action({
  args: { url: v.string() },
  returns: parsedRecipeValidator,
  handler: async (ctx, args) => {
    await requireIdentity(ctx);

    return runBackendEffect(
      importRecipeFromUrlProgram(args.url),
      recipeImportLayer,
      backendErrorToMessage
    );
  },
});
