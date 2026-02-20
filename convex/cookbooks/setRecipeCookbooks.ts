import { ConvexError, v } from "convex/values";

import { mutation } from "../_generated/server";
import {
  requireAppUserId,
  requireOwnedCookbook,
  requireOwnedRecipe,
} from "../backend/auth";
import {
  assertCookbookRecipeOwnershipInvariant,
  getValidCookbookRecipeLinkEntities,
} from "../backend/relations";
import { cookbookDocumentValidator } from "../backend/validators";

const MAX_COOKBOOKS_PER_RECIPE = 12;

export const setRecipeCookbooks = mutation({
  args: {
    recipeId: v.id("recipes"),
    cookbookIds: v.array(v.id("cookbooks")),
    clientUpdatedAt: v.optional(v.number()),
  },
  returns: v.array(cookbookDocumentValidator),
  handler: async (ctx, args) => {
    const userId = await requireAppUserId(ctx);
    const recipe = await requireOwnedRecipe(ctx, args.recipeId, userId);
    const now = args.clientUpdatedAt ?? Date.now();
    const recipeUpdatedAt = recipe.updatedAt ?? recipe._creationTime;

    if (recipeUpdatedAt > now) {
      const existingLinks = await ctx.db
        .query("cookbook_recipe_links")
        .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
        .collect();

      const cookbooks = await Promise.all(
        existingLinks.map(async (link) => {
          const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
          if (!entities) {
            return null;
          }

          if (String(entities.recipe._id) !== String(recipe._id)) {
            return null;
          }

          return entities.cookbook;
        })
      );

      return cookbooks
        .filter((cookbook): cookbook is NonNullable<typeof cookbook> => cookbook !== null)
        .sort((a, b) => a.name.localeCompare(b.name));
    }

    const dedupedCookbookIds = [...new Set(args.cookbookIds.map((id) => String(id)))].map(
      (id) => id as (typeof args.cookbookIds)[number]
    );

    if (dedupedCookbookIds.length > MAX_COOKBOOKS_PER_RECIPE) {
      throw new ConvexError({
        code: "INVALID_ARGUMENT",
        message: `A recipe can belong to up to ${MAX_COOKBOOKS_PER_RECIPE} cookbooks.`,
      });
    }

    const nextCookbooks = await Promise.all(
      dedupedCookbookIds.map((cookbookId) =>
        requireOwnedCookbook(ctx, cookbookId, userId)
      )
    );

    for (const cookbook of nextCookbooks) {
      assertCookbookRecipeOwnershipInvariant(cookbook, recipe, userId);
    }

    const existingLinks = await ctx.db
      .query("cookbook_recipe_links")
      .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
      .collect();

    const nextSet = new Set(dedupedCookbookIds.map((id) => String(id)));
    const invalidOrDuplicateLinkIds: typeof existingLinks[number]["_id"][] = [];
    const validLinkByCookbookKey = new Map<string, (typeof existingLinks)[number]>();

    for (const link of existingLinks) {
      const entities = await getValidCookbookRecipeLinkEntities(ctx, link, userId);
      if (!entities || String(entities.recipe._id) !== String(recipe._id)) {
        invalidOrDuplicateLinkIds.push(link._id);
        continue;
      }

      const cookbookKey = String(link.cookbookId);
      if (validLinkByCookbookKey.has(cookbookKey)) {
        invalidOrDuplicateLinkIds.push(link._id);
        continue;
      }

      validLinkByCookbookKey.set(cookbookKey, link);
    }

    const linksToDelete = [...invalidOrDuplicateLinkIds];
    for (const [cookbookKey, link] of validLinkByCookbookKey) {
      if (!nextSet.has(cookbookKey)) {
        linksToDelete.push(link._id);
      }
    }
    if (linksToDelete.length > 0) {
      await Promise.all(linksToDelete.map((linkId) => ctx.db.delete(linkId)));
    }

    const existingSet = new Set(validLinkByCookbookKey.keys());
    const cookbookIdsToAdd = dedupedCookbookIds.filter(
      (id) => !existingSet.has(String(id))
    );

    await Promise.all(
      cookbookIdsToAdd.map((cookbookId) =>
        ctx.db.insert("cookbook_recipe_links", {
          userId,
          cookbookId,
          recipeId: args.recipeId,
          createdAt: now,
        })
      )
    );

    await ctx.db.patch(recipe._id, {
      updatedAt: now,
    });

    return nextCookbooks.sort((a, b) => a.name.localeCompare(b.name));
  },
});
