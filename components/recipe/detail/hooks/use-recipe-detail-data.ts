import { useQuery } from "convex/react";
import { useMemo } from "react";

import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import {
  getRecipeFromSnapshot,
  listRecipeCookbooksFromSnapshot,
} from "@/lib/offline/snapshot-selectors";

type RecipeDoc = Doc<"recipes">;
type CookbookDoc = Doc<"cookbooks">;

export interface RecipeDetailDataState {
  readonly recipe: RecipeDoc | null;
  readonly availableCookbooks: CookbookDoc[] | undefined;
  readonly recipeCookbooks: CookbookDoc[] | undefined;
  readonly isOnline: boolean;
  readonly isInvalidRecipeId: boolean;
  readonly isRecipeLoading: boolean;
  readonly isRecipeMissing: boolean;
}

export function useRecipeDetailData(
  recipeId: Id<"recipes"> | null,
): RecipeDetailDataState {
  const { isOnline, snapshot } = useOfflineSync();

  const remoteRecipe = useQuery(
    api.recipes.getRecipe.getRecipe,
    recipeId && isOnline ? { recipeId } : "skip",
  );
  const remoteAvailableCookbooks = useQuery(
    api.cookbooks.listUserCookbooks.listUserCookbooks,
    recipeId && isOnline ? {} : "skip",
  );
  const remoteRecipeCookbooks = useQuery(
    api.cookbooks.listRecipeCookbooks.listRecipeCookbooks,
    recipeId && isOnline ? { recipeId } : "skip",
  );

  const recipe = useMemo(() => {
    if (remoteRecipe !== undefined) {
      return remoteRecipe;
    }

    if (!recipeId) {
      return null;
    }

    return getRecipeFromSnapshot(snapshot, recipeId);
  }, [recipeId, remoteRecipe, snapshot]);

  const availableCookbooks = useMemo(() => {
    if (remoteAvailableCookbooks !== undefined) {
      return remoteAvailableCookbooks;
    }
    return snapshot?.cookbooks;
  }, [remoteAvailableCookbooks, snapshot?.cookbooks]);

  const recipeCookbooks = useMemo(() => {
    if (remoteRecipeCookbooks !== undefined) {
      return remoteRecipeCookbooks;
    }

    if (!recipeId) {
      return undefined;
    }

    return snapshot ? listRecipeCookbooksFromSnapshot(snapshot, recipeId) : undefined;
  }, [recipeId, remoteRecipeCookbooks, snapshot]);

  const isInvalidRecipeId = recipeId === null;
  const isRecipeLoading =
    recipeId !== null && isOnline && remoteRecipe === undefined && recipe === null;
  const isRecipeMissing = recipeId !== null && !isRecipeLoading && recipe === null;

  return {
    recipe,
    availableCookbooks,
    recipeCookbooks,
    isOnline,
    isInvalidRecipeId,
    isRecipeLoading,
    isRecipeMissing,
  };
}
