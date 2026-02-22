import { query } from "../_generated/server";
import { v } from "convex/values";

import { requireAppUserId } from "../backend/auth";
import { recipeImportSessionProgressValidator } from "../backend/validators";

export const getImportProgress = query({
  args: {
    requestId: v.string(),
  },
  returns: v.union(recipeImportSessionProgressValidator, v.null()),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);

    const session = await ctx.db
      .query("recipe_import_sessions")
      .withIndex("by_user_request", (query) =>
        query.eq("userId", userId).eq("requestId", args.requestId)
      )
      .first();

    if (!session) {
      return null;
    }

    return {
      userId: session.userId,
      requestId: session.requestId,
      url: session.url,
      overallStatus: session.overallStatus,
      currentStage: session.currentStage,
      stages: session.stages,
      degradedWarnings: session.degradedWarnings,
      failureMessage: session.failureMessage,
      startedAt: session.startedAt,
      updatedAt: session.updatedAt,
      completedAt: session.completedAt,
    };
  },
});
