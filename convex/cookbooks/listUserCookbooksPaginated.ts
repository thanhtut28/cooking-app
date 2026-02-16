import { paginationOptsValidator, paginationResultValidator } from "convex/server";

import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { cookbookDocumentValidator } from "../backend/validators";

export const listUserCookbooksPaginated = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(cookbookDocumentValidator),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);

    return ctx.db
      .query("cookbooks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});
