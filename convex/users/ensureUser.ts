import { mutation } from "../_generated/server";

export const ensureUser = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", "dev@souschef.app"))
      .first();

    if (existing) return existing._id;

    return await ctx.db.insert("users", {
      name: "Dev Chef",
      email: "dev@souschef.app",
      skillLevel: "intermediate",
      dietaryRestrictions: [],
      cuisinePreferences: [],
      xp: 0,
      level: 1,
      onboardingCompleted: false,
    });
  },
});
