import { ConvexError } from "convex/values";

import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type RelationContext = Pick<QueryCtx | MutationCtx, "db">;

function sameId(left: string, right: string): boolean {
  return left === right;
}

export function assertCookbookRecipeOwnershipInvariant(
  cookbook: Doc<"cookbooks">,
  recipe: Doc<"recipes">,
  authenticatedUserId: Id<"users">
) {
  const userId = String(authenticatedUserId);
  const cookbookOwner = String(cookbook.userId);
  const recipeOwner = String(recipe.createdBy);

  if (
    !sameId(cookbookOwner, userId) ||
    !sameId(recipeOwner, userId) ||
    !sameId(cookbookOwner, recipeOwner)
  ) {
    throw new ConvexError({
      code: "UNAUTHORIZED",
      message: "Recipe and cookbook ownership must match.",
    });
  }
}

export async function getValidCookbookRecipeLinkEntities(
  ctx: RelationContext,
  link: Doc<"cookbook_recipe_links">,
  expectedUserId?: Id<"users">
): Promise<{ cookbook: Doc<"cookbooks">; recipe: Doc<"recipes"> } | null> {
  const [cookbook, recipe] = await Promise.all([
    ctx.db.get(link.cookbookId),
    ctx.db.get(link.recipeId),
  ]);

  if (!cookbook || !recipe) {
    return null;
  }

  const linkOwner = String(link.userId);
  const cookbookOwner = String(cookbook.userId);
  const recipeOwner = String(recipe.createdBy);

  if (!sameId(linkOwner, cookbookOwner) || !sameId(linkOwner, recipeOwner)) {
    return null;
  }

  if (expectedUserId && !sameId(linkOwner, String(expectedUserId))) {
    return null;
  }

  return { cookbook, recipe };
}
