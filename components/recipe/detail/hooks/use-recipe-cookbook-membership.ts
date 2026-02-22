import { useMutation } from "convex/react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";

type RecipeDoc = Doc<"recipes">;
type CookbookDoc = Doc<"cookbooks">;

interface UseRecipeCookbookMembershipInput {
  readonly recipe: RecipeDoc | null;
  readonly availableCookbooks: CookbookDoc[] | undefined;
  readonly recipeCookbooks: CookbookDoc[] | undefined;
}

export interface RecipeCookbookMembershipState {
  readonly selectedCookbookIdSet: Set<Id<"cookbooks">>;
  readonly assignedCookbooks: CookbookDoc[];
  readonly hasAssignedCookbooks: boolean;
  readonly isSavingCookbookMembership: boolean;
  readonly cookbookMembershipError: string | null;
  readonly isCookbookSheetOpen: boolean;
  readonly openCookbookSheet: () => void;
  readonly closeCookbookSheet: () => void;
  readonly toggleCookbookMembership: (cookbookId: Id<"cookbooks">) => void;
}

export function useRecipeCookbookMembership(
  input: UseRecipeCookbookMembershipInput,
): RecipeCookbookMembershipState {
  const { recipe, availableCookbooks, recipeCookbooks } = input;
  const { applySnapshotUpdate, enqueueOperation, isOnline } = useOfflineSync();
  const setRecipeCookbooks = useMutation(
    api.cookbooks.setRecipeCookbooks.setRecipeCookbooks,
  );

  const [selectedCookbookIds, setSelectedCookbookIds] = useState<Id<"cookbooks">[]>(
    [],
  );
  const [isSavingCookbookMembership, setIsSavingCookbookMembership] = useState(false);
  const [cookbookMembershipError, setCookbookMembershipError] = useState<string | null>(
    null,
  );
  const [isCookbookSheetOpen, setIsCookbookSheetOpen] = useState(false);

  useEffect(() => {
    if (!recipeCookbooks) {
      return;
    }
    setSelectedCookbookIds(recipeCookbooks.map((cookbook) => cookbook._id));
    setCookbookMembershipError(null);
  }, [recipeCookbooks]);

  const persistCookbookMembership = useCallback(
    async (nextCookbookIds: Id<"cookbooks">[]) => {
      if (!recipe) {
        return;
      }

      setIsSavingCookbookMembership(true);
      setCookbookMembershipError(null);
      try {
        const clientUpdatedAt = Date.now();
        if (!isOnline) {
          await enqueueOperation({
            type: "setRecipeCookbooks",
            dedupeKey: `setRecipeCookbooks:${recipe._id}`,
            payload: {
              recipeId: String(recipe._id),
              cookbookIds: nextCookbookIds.map((cookbookId) => String(cookbookId)),
              clientUpdatedAt,
            },
          });
        } else {
          await setRecipeCookbooks({
            recipeId: recipe._id,
            cookbookIds: nextCookbookIds,
            clientUpdatedAt,
          });
        }

        await applySnapshotUpdate((currentSnapshot) => {
          const linksWithoutRecipe = currentSnapshot.cookbookRecipeLinks.filter(
            (link) => String(link.recipeId) !== String(recipe._id),
          );

          const nextLinks = [
            ...linksWithoutRecipe,
            ...nextCookbookIds.map((cookbookId) => ({
              _id: `offline-link-${recipe._id}-${String(cookbookId)}` as Id<"cookbook_recipe_links">,
              _creationTime: clientUpdatedAt,
              userId:
                currentSnapshot.cookbooks[0]?.userId ??
                currentSnapshot.recipes[0]?.createdBy ??
                recipe.createdBy,
              cookbookId,
              recipeId: recipe._id,
              createdAt: clientUpdatedAt,
            })),
          ];

          return {
            ...currentSnapshot,
            cookbookRecipeLinks: nextLinks,
            recipes: currentSnapshot.recipes.map((snapshotRecipe) =>
              String(snapshotRecipe._id) === String(recipe._id)
                ? { ...snapshotRecipe, updatedAt: clientUpdatedAt }
                : snapshotRecipe,
            ),
          };
        });
      } catch (error) {
        setCookbookMembershipError(
          error instanceof Error
            ? error.message
            : "Unable to update cookbook assignments.",
        );
      } finally {
        setIsSavingCookbookMembership(false);
      }
    },
    [applySnapshotUpdate, enqueueOperation, isOnline, recipe, setRecipeCookbooks],
  );

  const toggleCookbookMembership = useCallback(
    (cookbookId: Id<"cookbooks">) => {
      setSelectedCookbookIds((current) => {
        const exists = current.some((id) => id === cookbookId);
        const next = exists
          ? current.filter((id) => id !== cookbookId)
          : [...current, cookbookId];
        void persistCookbookMembership(next);
        return next;
      });
    },
    [persistCookbookMembership],
  );

  const openCookbookSheet = useCallback(() => {
    setCookbookMembershipError(null);
    setIsCookbookSheetOpen(true);
  }, []);

  const closeCookbookSheet = useCallback(() => {
    setIsCookbookSheetOpen(false);
  }, []);

  const selectedCookbookIdSet = useMemo(
    () => new Set(selectedCookbookIds),
    [selectedCookbookIds],
  );

  const assignedCookbooks = useMemo(() => {
    if (availableCookbooks) {
      return availableCookbooks.filter((cookbook) =>
        selectedCookbookIdSet.has(cookbook._id),
      );
    }

    return (recipeCookbooks ?? []).filter((cookbook) =>
      selectedCookbookIdSet.has(cookbook._id),
    );
  }, [availableCookbooks, recipeCookbooks, selectedCookbookIdSet]);

  return {
    selectedCookbookIdSet,
    assignedCookbooks,
    hasAssignedCookbooks: assignedCookbooks.length > 0,
    isSavingCookbookMembership,
    cookbookMembershipError,
    isCookbookSheetOpen,
    openCookbookSheet,
    closeCookbookSheet,
    toggleCookbookMembership,
  };
}
