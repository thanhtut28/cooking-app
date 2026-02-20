import { ConvexError, v } from "convex/values";

import { internalMutation } from "../_generated/server";

export const repairUserStatsById = internalMutation({
  args: {
    userId: v.id("users"),
    dryRun: v.optional(v.boolean()),
  },
  returns: v.object({
    userId: v.id("users"),
    dryRun: v.boolean(),
    readFailed: v.boolean(),
    patched: v.boolean(),
    nextTotalRecipesSaved: v.number(),
    nextTotalRecipesCompleted: v.number(),
  }),
  handler: async (ctx, args) => {
    const dryRun = args.dryRun ?? false;

    let readFailed = false;
    let nextTotalRecipesSaved = 0;
    let nextTotalRecipesCompleted = 0;

    try {
      const existing = await ctx.db.get(args.userId);
      if (!existing) {
        throw new ConvexError({
          code: "NOT_FOUND",
          message: "User not found.",
        });
      }

      nextTotalRecipesSaved = existing.totalRecipesSaved ?? 0;
      nextTotalRecipesCompleted = existing.totalRecipesCompleted ?? 0;
    } catch (error) {
      // If legacy docs fail schema validation on read, we can still patch required defaults.
      if (error instanceof ConvexError && error.data?.code === "NOT_FOUND") {
        throw error;
      }
      readFailed = true;
    }

    if (!dryRun) {
      await ctx.db.patch(args.userId, {
        totalRecipesSaved: nextTotalRecipesSaved,
        totalRecipesCompleted: nextTotalRecipesCompleted,
      });
    }

    return {
      userId: args.userId,
      dryRun,
      readFailed,
      patched: !dryRun,
      nextTotalRecipesSaved,
      nextTotalRecipesCompleted,
    };
  },
});
