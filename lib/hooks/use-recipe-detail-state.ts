import { useMutation } from "convex/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { inferCookingMethod } from "@/lib/utils/infer-cooking-method";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import { getEffectiveServings, getScaledQuantityUnitLabel } from "@/lib/utils/servings-scale";

type RecipeDoc = Doc<"recipes">;

interface UseRecipeDetailStateResult {
   checkedIngredients: ReadonlySet<number>;
   displayServings: number;
   hasPendingServingChanges: boolean;
   inferredMethods: CookingMethod[];
   isNutritionLoading: boolean;
   isSavingServings: boolean;
   nutritionError: string | null;
   scaledIngredientQuantityLabels: string[];
   servingsError: string | null;
   incrementServings: () => void;
   decrementServings: () => void;
   savePreferredServings: () => Promise<void>;
   toggleIngredient: (index: number) => void;
}

export function useRecipeDetailState(
   recipe: RecipeDoc | null | undefined,
): UseRecipeDetailStateResult {
   const { applySnapshotUpdate, enqueueOperation, isOnline } = useOfflineSync();
   const ensureRecipeNutrition = useMutation(
      api.recipes.ensureRecipeNutrition.ensureRecipeNutrition,
   );
   const updateRecipePreferredServings = useMutation(
      api.recipes.updateRecipePreferredServings.updateRecipePreferredServings,
   );

   const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(new Set());
   const [selectedServings, setSelectedServings] = useState(1);
   const [isSavingServings, setIsSavingServings] = useState(false);
   const [servingsError, setServingsError] = useState<string | null>(null);
   const [isNutritionLoading, setIsNutritionLoading] = useState(false);
   const [nutritionError, setNutritionError] = useState<string | null>(null);
   const nutritionRequestedRecipeIds = useRef<Set<string>>(new Set());

   const inferredMethods = useMemo<CookingMethod[]>(
      () => (recipe?.steps ?? []).map(step => inferCookingMethod(step.instruction).method),
      [recipe?.steps],
   );
   const effectiveSavedServings = useMemo(
      () => (recipe ? getEffectiveServings(recipe.servings, recipe.preferredServings) : 1),
      [recipe],
   );
   const displayServings = selectedServings;
   const hasPendingServingChanges = recipe ? displayServings !== effectiveSavedServings : false;
   const scaledIngredientQuantityLabels = useMemo(
      () =>
         (recipe?.ingredients ?? []).map(ingredient =>
            getScaledQuantityUnitLabel(
               ingredient.quantity,
               ingredient.unit,
               recipe?.servings ?? 1,
               displayServings,
            ),
         ),
      [displayServings, recipe?.ingredients, recipe?.servings],
   );

   useEffect(() => {
      if (!recipe) {
         return;
      }
      setSelectedServings(effectiveSavedServings);
      setServingsError(null);
   }, [effectiveSavedServings, recipe]);

   useEffect(() => {
      if (!recipe || recipe.nutrition || nutritionRequestedRecipeIds.current.has(recipe._id)) {
         return;
      }

      nutritionRequestedRecipeIds.current.add(recipe._id);
      setIsNutritionLoading(true);
      setNutritionError(null);

      void ensureRecipeNutrition({ recipeId: recipe._id })
         .catch(() => {
            setNutritionError("Could not calculate nutrition right now.");
         })
         .finally(() => {
            setIsNutritionLoading(false);
         });
   }, [ensureRecipeNutrition, recipe]);

   useEffect(() => {
      if (recipe?.nutrition) {
         setNutritionError(null);
      }
   }, [recipe?.nutrition]);

   const adjustServings = useCallback((delta: number) => {
      setSelectedServings(current => {
         const next = Math.max(1, Math.min(20, current + delta));
         return next;
      });
      setServingsError(null);
   }, []);

   const incrementServings = useCallback(() => {
      adjustServings(1);
   }, [adjustServings]);

   const decrementServings = useCallback(() => {
      adjustServings(-1);
   }, [adjustServings]);

   const savePreferredServings = useCallback(async () => {
      if (!recipe || !hasPendingServingChanges || isSavingServings) {
         return;
      }

      setIsSavingServings(true);
      setServingsError(null);
      setNutritionError(null);
      setIsNutritionLoading(true);
      try {
         const clientUpdatedAt = Date.now();

         if (!isOnline) {
            await enqueueOperation({
               type: "updateRecipePreferredServings",
               dedupeKey: `updateRecipePreferredServings:${recipe._id}`,
               payload: {
                  recipeId: String(recipe._id),
                  preferredServings: displayServings,
                  clientUpdatedAt,
               },
            });
         } else {
            await updateRecipePreferredServings({
               recipeId: recipe._id,
               preferredServings: displayServings,
               clientUpdatedAt,
            });
         }

         await applySnapshotUpdate((currentSnapshot) => ({
            ...currentSnapshot,
            recipes: currentSnapshot.recipes.map((snapshotRecipe) =>
               String(snapshotRecipe._id) === String(recipe._id)
                  ? {
                       ...snapshotRecipe,
                       preferredServings: displayServings,
                       updatedAt: clientUpdatedAt,
                    }
                  : snapshotRecipe,
            ),
         }));
      } catch {
         setServingsError("Could not update servings. Please try again.");
      } finally {
         setIsSavingServings(false);
         setIsNutritionLoading(false);
      }
   }, [
      displayServings,
      applySnapshotUpdate,
      enqueueOperation,
      hasPendingServingChanges,
      isOnline,
      isSavingServings,
      recipe,
      updateRecipePreferredServings,
   ]);

   const toggleIngredient = useCallback((index: number) => {
      setCheckedIngredients(prev => {
         const next = new Set(prev);
         if (next.has(index)) {
            next.delete(index);
         } else {
            next.add(index);
         }
         return next;
      });
   }, []);

   return {
      checkedIngredients,
      displayServings,
      hasPendingServingChanges,
      inferredMethods,
      isNutritionLoading,
      isSavingServings,
      nutritionError,
      scaledIngredientQuantityLabels,
      servingsError,
      incrementServings,
      decrementServings,
      savePreferredServings,
      toggleIngredient,
   };
}
