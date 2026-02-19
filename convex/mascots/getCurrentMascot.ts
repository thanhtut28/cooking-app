import { v } from "convex/values";

import { query } from "../_generated/server";

const DEFAULT_MASCOT = {
  name: "Sous Chef",
  animal: "wok",
  isDefault: true,
} as const;

export const getCurrentMascot = query({
  args: {},
  returns: v.object({
    mascotId: v.optional(v.id("mascots")),
    name: v.string(),
    animal: v.string(),
    isDefault: v.boolean(),
  }),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return DEFAULT_MASCOT;
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_auth_subject", (q) => q.eq("authSubject", identity.subject))
      .first();

    if (!user?.currentMascotId) {
      return DEFAULT_MASCOT;
    }

    const mascot = await ctx.db.get(user.currentMascotId);
    if (!mascot) {
      return DEFAULT_MASCOT;
    }

    return {
      mascotId: mascot._id,
      name: mascot.name,
      animal: mascot.animal,
      isDefault: false,
    };
  },
});
