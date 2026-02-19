import { query } from "../_generated/server";
import { requireAppUserId } from "../backend/auth";
import { getCurrentUserStreakSingleton } from "../backend/singletons";
import { streakDocumentOrNullValidator } from "../backend/validators";

export const getCurrentStreak = query({
  args: {},
  returns: streakDocumentOrNullValidator,
  handler: async (ctx) => {
    const userId = await requireAppUserId(ctx);
    return getCurrentUserStreakSingleton(ctx, userId);
  },
});
