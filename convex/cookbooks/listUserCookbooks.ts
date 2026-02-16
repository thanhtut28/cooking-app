import { query } from "../_generated/server";
import { v } from "convex/values";

import { requireAppUserId } from "../backend/auth";
import { makeCookbookReadLayer } from "../backend/layers";
import { listUserCookbooksProgram } from "../backend/programs/cookbooks";
import { runBackendEffect } from "../backend/runtime";
import { backendErrorToMessage } from "../backend/errors";
import { cookbookDocumentValidator } from "../backend/validators";

export const listUserCookbooks = query({
  args: {},
  returns: v.array(cookbookDocumentValidator),
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);

    return runBackendEffect(
      listUserCookbooksProgram(userId),
      makeCookbookReadLayer(ctx.db),
      backendErrorToMessage
    );
  },
});
