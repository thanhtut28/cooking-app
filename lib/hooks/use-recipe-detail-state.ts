import { useMutation } from "convex/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { inferCookingMethod } from "@/lib/utils/infer-cooking-method";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import { getEffectiveServings, getScaledQuantityUnitLabel } from "@/lib/utils/servings-scale";

type RecipeDoc = Doc<"recipes">;
const MIN_SERVINGS = 1;
const MAX_SERVINGS = 20;
const SERVINGS_AUTOSAVE_DEBOUNCE_MS = 500;

interface UseRecipeDetailStateResult {
   checkedIngredients: ReadonlySet<number>;
   displayServings: number;
   inferredMethods: CookingMethod[];
   isNutritionLoading: boolean;
   nutritionError: string | null;
   scaledIngredientQuantityLabels: string[];
   servingsError: string | null;
   incrementServings: () => void;
   decrementServings: () => void;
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
   const [servingsError, setServingsError] = useState<string | null>(null);
   const [isNutritionLoading, setIsNutritionLoading] = useState(false);
   const [nutritionError, setNutritionError] = useState<string | null>(null);
   const nutritionRequestedRecipeIds = useRef<Set<string>>(new Set());
   const servingSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
   const activeRecipeIdRef = useRef<string | null>(null);
   const previousEffectiveServingsRef = useRef<number | null>(null);
   const servingSaveSequenceRef = useRef(0);
   const latestServingSaveSequenceRef = useRef(0);

   const inferredMethods = useMemo<CookingMethod[]>(
      () => (recipe?.steps ?? []).map(step => inferCookingMethod(step.instruction).method),
      [recipe?.steps],
   );
   const effectiveSavedServings = useMemo(
      () => (recipe ? getEffectiveServings(recipe.servings, recipe.preferredServings) : 1),
      [recipe],
   );
   const recipeId = recipe?._id ?? null;
   const displayServings = selectedServings;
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
      if (!recipeId) {
         activeRecipeIdRef.current = null;
         previousEffectiveServingsRef.current = null;
         return;
      }

      const nextRecipeId = String(recipeId);
      const previousRecipeId = activeRecipeIdRef.current;
      const previousEffectiveServings = previousEffectiveServingsRef.current;
      const isRecipeChanged = previousRecipeId !== nextRecipeId;

      setSelectedServings((current) => {
         if (isRecipeChanged) {
            return effectiveSavedServings;
         }

         // Preserve optimistic local edits while server state catches up.
         if (previousEffectiveServings !== null && current !== previousEffectiveServings) {
            return current;
         }

         return effectiveSavedServings;
      });

      if (isRecipeChanged) {
         if (servingSaveTimeoutRef.current) {
            clearTimeout(servingSaveTimeoutRef.current);
            servingSaveTimeoutRef.current = null;
         }
         setServingsError(null);
         latestServingSaveSequenceRef.current += 1;
      }

      activeRecipeIdRef.current = nextRecipeId;
      previousEffectiveServingsRef.current = effectiveSavedServings;
   }, [effectiveSavedServings, recipeId]);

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

   useEffect(
      () => () => {
         if (servingSaveTimeoutRef.current) {
            clearTimeout(servingSaveTimeoutRef.current);
            servingSaveTimeoutRef.current = null;
         }
      },
      [],
   );

   const adjustServings = useCallback((delta: number) => {
      setSelectedServings(current => {
         const next = Math.max(MIN_SERVINGS, Math.min(MAX_SERVINGS, current + delta));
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

   const savePreferredServings = useCallback(
      async (targetRecipeId: RecipeDoc["_id"], nextServings: number) => {
         const recipeIdKey = String(targetRecipeId);
         const saveSequence = ++servingSaveSequenceRef.current;
         latestServingSaveSequenceRef.current = saveSequence;
         setServingsError(null);

         try {
            const clientUpdatedAt = Date.now();

            if (!isOnline) {
               await enqueueOperation({
                  type: "updateRecipePreferredServings",
                  dedupeKey: `updateRecipePreferredServings:${targetRecipeId}`,
                  payload: {
                     recipeId: recipeIdKey,
                     preferredServings: nextServings,
                     clientUpdatedAt,
                  },
               });
            } else {
               await updateRecipePreferredServings({
                  recipeId: targetRecipeId,
                  preferredServings: nextServings,
                  clientUpdatedAt,
               });
            }

            if (
               latestServingSaveSequenceRef.current !== saveSequence ||
               activeRecipeIdRef.current !== recipeIdKey
            ) {
               return;
            }

            await applySnapshotUpdate((currentSnapshot) => ({
               ...currentSnapshot,
               recipes: currentSnapshot.recipes.map((snapshotRecipe) =>
                  String(snapshotRecipe._id) === recipeIdKey
                     ? {
                          ...snapshotRecipe,
                          preferredServings: nextServings,
                          updatedAt: clientUpdatedAt,
                       }
                     : snapshotRecipe,
               ),
            }));
         } catch {
            if (
               latestServingSaveSequenceRef.current === saveSequence &&
               activeRecipeIdRef.current === recipeIdKey
            ) {
               setServingsError("Could not update servings. Tap +/- to retry.");
            }
         }
      },
      [applySnapshotUpdate, enqueueOperation, isOnline, updateRecipePreferredServings],
   );

   useEffect(() => {
      if (!recipeId || displayServings === effectiveSavedServings) {
         if (servingSaveTimeoutRef.current) {
            clearTimeout(servingSaveTimeoutRef.current);
            servingSaveTimeoutRef.current = null;
         }
         return;
      }

      if (servingSaveTimeoutRef.current) {
         clearTimeout(servingSaveTimeoutRef.current);
      }

      servingSaveTimeoutRef.current = setTimeout(() => {
         servingSaveTimeoutRef.current = null;
         void savePreferredServings(recipeId, displayServings);
      }, SERVINGS_AUTOSAVE_DEBOUNCE_MS);

      return () => {
         if (servingSaveTimeoutRef.current) {
            clearTimeout(servingSaveTimeoutRef.current);
            servingSaveTimeoutRef.current = null;
         }
      };
   }, [displayServings, effectiveSavedServings, recipeId, savePreferredServings]);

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
      inferredMethods,
      isNutritionLoading,
      nutritionError,
      scaledIngredientQuantityLabels,
      servingsError,
      incrementServings,
      decrementServings,
      toggleIngredient,
   };
}
