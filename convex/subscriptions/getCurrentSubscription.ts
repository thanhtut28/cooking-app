import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { getCurrentUserSubscriptionSingleton } from "../backend/singletons";
import { subscriptionDocumentOrNullValidator } from "../backend/validators";

export const getCurrentSubscription = query({
  args: {},
  returns: subscriptionDocumentOrNullValidator,
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);
    return getCurrentUserSubscriptionSingleton(ctx, userId);
  },
});
