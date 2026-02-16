import { paginationOptsValidator, paginationResultValidator } from "convex/server";
import { v } from "convex/values";

import { query } from "../_generated/server";
import { cookbookDocumentValidator } from "../backend/validators";

export const listUserCookbooksPaginated = query({
  args: {
    userId: v.id("users"),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(cookbookDocumentValidator),
  handler: async (ctx, args) => {
    return ctx.db
      .query("cookbooks")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});
