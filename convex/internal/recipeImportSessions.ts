import { internalMutation } from "../_generated/server";
import { recipeImportSessionProgressValidator } from "../backend/validators";

export const upsertRecipeImportSession = internalMutation({
  args: {
    session: recipeImportSessionProgressValidator,
  },
  returns: recipeImportSessionProgressValidator,
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("recipe_import_sessions")
      .withIndex("by_user_request", (query) =>
        query
          .eq("userId", args.session.userId)
          .eq("requestId", args.session.requestId)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, args.session);
      return args.session;
    }

    await ctx.db.insert("recipe_import_sessions", args.session);
    return args.session;
  },
});
