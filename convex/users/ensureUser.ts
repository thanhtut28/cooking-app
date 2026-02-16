import { mutation } from "../_generated/server";
import { v } from "convex/values";

import { requireIdentity } from "../backend/auth";
import { makeUserLayer } from "../backend/layers";
import { ensureCurrentUserProgram } from "../backend/programs/users";
import { runBackendEffect } from "../backend/runtime";
import { backendErrorToMessage } from "../backend/errors";

function deriveName(identity: { name?: string; email?: string }) {
  const identityName = identity.name?.trim();
  if (identityName) {
    return identityName;
  }

  const emailPrefix = identity.email?.split("@")[0]?.trim();
  if (emailPrefix) {
    return emailPrefix;
  }

  return "Chef";
}

export const ensureCurrentUser = mutation({
  args: {},
  returns: v.id("users"),
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);

    return runBackendEffect(
      ensureCurrentUserProgram({
        authSubject: identity.subject,
        name: deriveName(identity),
        email: identity.email,
        avatarUrl: identity.picture,
      }),
      makeUserLayer(ctx.db),
      backendErrorToMessage
    );
  },
});

export const ensureUser = ensureCurrentUser;
