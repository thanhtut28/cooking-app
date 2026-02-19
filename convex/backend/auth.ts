import { ConvexError } from "convex/values";

import type { Id } from "../_generated/dataModel";
import type { ActionCtx, MutationCtx, QueryCtx } from "../_generated/server";

type IdentityContext = Pick<QueryCtx | MutationCtx | ActionCtx, "auth">;
type UserLookupContext = Pick<QueryCtx | MutationCtx, "auth" | "db">;
type RecipeLookupContext = Pick<QueryCtx | MutationCtx, "db">;

interface AuthIdentity {
  readonly subject: string;
  readonly email?: string;
  readonly name?: string;
  readonly picture?: string;
}

function throwUnauthorized(): never {
  throw new ConvexError({
    code: "UNAUTHORIZED",
    message: "You must be signed in to continue.",
  });
}

export async function requireIdentity(
  ctx: IdentityContext
): Promise<AuthIdentity> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity || typeof identity.subject !== "string") {
    throwUnauthorized();
  }
  return identity as AuthIdentity;
}

export async function requireAppUserId(
  ctx: UserLookupContext
): Promise<Id<"users">> {
  const identity = await requireIdentity(ctx);

  const user = await ctx.db
    .query("users")
    .withIndex("by_auth_subject", (q) => q.eq("authSubject", identity.subject))
    .first();

  if (!user) {
    throw new ConvexError({
      code: "PROFILE_NOT_FOUND",
      message: "Complete user setup before using this feature.",
    });
  }

  return user._id;
}

export function requireOwner(
  ownerId: Id<"users">,
  authenticatedUserId: Id<"users">
) {
  if (ownerId !== authenticatedUserId) {
    throwUnauthorized();
  }
}

export async function requireOwnedRecipe(
  ctx: RecipeLookupContext,
  recipeId: Id<"recipes">,
  authenticatedUserId: Id<"users">
) {
  const recipe = await ctx.db.get(recipeId);

  if (!recipe) {
    throw new ConvexError({
      code: "NOT_FOUND",
      message: "Recipe not found.",
    });
  }

  requireOwner(recipe.createdBy, authenticatedUserId);
  return recipe;
}

export async function requireOwnedCookbook(
  ctx: RecipeLookupContext,
  cookbookId: Id<"cookbooks">,
  authenticatedUserId: Id<"users">
) {
  const cookbook = await ctx.db.get(cookbookId);

  if (!cookbook) {
    throw new ConvexError({
      code: "NOT_FOUND",
      message: "Cookbook not found.",
    });
  }

  requireOwner(cookbook.userId, authenticatedUserId);
  return cookbook;
}
