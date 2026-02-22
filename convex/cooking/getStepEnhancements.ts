import { v } from "convex/values";

import { query } from "../_generated/server";
import { requireAppUserId, requireOwnedRecipe } from "../backend/auth";
import { stepEnhancementListValidator } from "../backend/validators";
import { buildStepEnhancements } from "../../lib/gamification/progression";

export const getStepEnhancements = query({
  args: {
    recipeId: v.id("recipes"),
  },
  returns: stepEnhancementListValidator,
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const recipe = await requireOwnedRecipe(ctx, args.recipeId, userId);
    return buildStepEnhancements(
      recipe.steps,
      recipe.narrativeContent?.stepNarratives ?? []
    );
  },
});
