import { mutation } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { groceryListDocumentValidator } from "../backend/validators";
import { ensureActiveGroceryList as ensureActiveList } from "./_shared";

export const ensureActiveGroceryList = mutation({
  args: {},
  returns: groceryListDocumentValidator,
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);
    return ensureActiveList(ctx, userId, Date.now());
  },
});
