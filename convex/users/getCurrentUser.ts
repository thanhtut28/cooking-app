import { query } from "../_generated/server";

import { requireIdentity } from "../backend/auth";
import { userDocumentOrNullValidator } from "../backend/validators";

export const getCurrentUser = query({
  args: {},
  returns: userDocumentOrNullValidator,
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);

    return ctx.db
      .query("users")
      .withIndex("by_auth_subject", (q) => q.eq("authSubject", identity.subject))
      .first();
  },
});
