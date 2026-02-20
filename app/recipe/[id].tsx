import { useMutation, useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CookbookBottomSheet } from "@/components/cookbook/cookbook-bottom-sheet";
import {
   ImagePlaceholder,
   RecipeDetailActionsBar,
   RecipeDetailCookbookSheetContent,
   RecipeDetailCookbookShelf,
   RecipeDetailFeatureSection,
   RecipeDetailHeaderCard,
   RecipeDetailIngredientsSection,
   RecipeDetailPortionControl,
   RecipeDetailStepsSection,
} from "@/components/recipe/detail/recipe-detail-sections";
import { NutritionSection } from "@/components/recipe/nutrition-section";
import { ChunkyBackButton, ChunkyButton } from "@/components/ui/chunky";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import {
   getRecipeFromSnapshot,
   listRecipeCookbooksFromSnapshot,
} from "@/lib/offline/snapshot-selectors";
import { useRecipeDetailState } from "@/lib/hooks/use-recipe-detail-state";
import {
   trackMascotNudgeInteracted,
   trackMascotNudgeShown,
   trackMascotNudgeSuppressed,
} from "@/lib/mascot/analytics";
import { appendRecentNudgeIds } from "@/lib/mascot/cooldown";
import {
   mascotCooldownMs,
   mascotMaxPerMinute,
   mascotNudgesEnabled,
} from "@/lib/mascot/feature-flags";
import { createSeededRandom, selectMascotNudge } from "@/lib/mascot/selector";
import type {
   MascotNudge,
   MascotStateSnapshot,
   NudgeAnalyticsSource,
   NudgeContext,
} from "@/lib/mascot/types";

function getSourceHost(sourceUrl: string | undefined): string | null {
   if (!sourceUrl) {
      return null;
   }

   try {
      return new URL(sourceUrl).hostname.replace("www.", "");
   } catch {
      return null;
   }
}

export default function RecipeDetailScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const { applySnapshotUpdate, enqueueOperation, isOnline, snapshot } = useOfflineSync();
   const { id } = useLocalSearchParams<{ id: string }>();
   const recipeId = typeof id === "string" ? (id as Id<"recipes">) : null;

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
   const setRecipeCookbooks = useMutation(api.cookbooks.setRecipeCookbooks.setRecipeCookbooks);
   const addRecipeIngredientsToActiveList = useMutation(
      api.groceries.addRecipeIngredientsToActiveList.addRecipeIngredientsToActiveList,
   );
   const {
      checkedIngredients,
      decrementServings,
      displayServings,
      hasPendingServingChanges,
      incrementServings,
      inferredMethods,
      isNutritionLoading,
      isSavingServings,
      nutritionError,
      scaledIngredientQuantityLabels,
      servingsError,
      savePreferredServings,
      toggleIngredient,
   } = useRecipeDetailState(recipe);

   const [selectedCookbookIds, setSelectedCookbookIds] = useState<Id<"cookbooks">[]>([]);
   const [isSavingCookbookMembership, setIsSavingCookbookMembership] = useState(false);
   const [cookbookMembershipError, setCookbookMembershipError] = useState<string | null>(null);
   const [isCookbookSheetOpen, setIsCookbookSheetOpen] = useState(false);
   const [heroNudge, setHeroNudge] = useState<MascotNudge | null>(null);

   const isMascotNudgesEnabled = mascotNudgesEnabled;
   const recentNudgeIdsRef = useRef<string[]>([]);
   const lastNudgeAtRef = useRef<number | null>(null);
   const nudgesShownInLastMinuteRef = useRef<number[]>([]);
   const previousCheckedIngredientsRef = useRef(0);
   const previousServingsRef = useRef<number | null>(null);

   useEffect(() => {
      if (!recipeCookbooks) {
         return;
      }
      setSelectedCookbookIds(recipeCookbooks.map(cookbook => cookbook._id));
      setCookbookMembershipError(null);
   }, [recipeCookbooks]);

   const handleBack = useCallback(() => {
      router.back();
   }, [router]);

   const sourceHost = useMemo(() => (recipe ? getSourceHost(recipe.sourceUrl) : null), [recipe]);
   const xpEstimate = useMemo(
      () => (recipe ? Math.round(recipe.cookTimeMinutes * 3 + recipe.steps.length * 5) : 0),
      [recipe],
   );
   const scrollContentContainerStyle = useMemo(
      () => ({ paddingBottom: 120 + insets.bottom }),
      [insets.bottom],
   );

   const [isScrolledPastImage, setIsScrolledPastImage] = useState(false);
   const handleScroll = useCallback((event: { nativeEvent: { contentOffset: { y: number } } }) => {
      const offsetY = event.nativeEvent.contentOffset.y;
      const threshold = 200;
      setIsScrolledPastImage(offsetY >= threshold);
   }, []);

   const mascotSnapshot = useMemo<MascotStateSnapshot>(
      () => ({
         recipeTitle: recipe?.title ?? "Recipe",
         totalIngredients: recipe?.ingredients.length ?? 0,
         checkedIngredientCount: checkedIngredients.size,
         baseServings: recipe?.servings ?? displayServings,
         currentServings: displayServings,
         totalSteps: recipe?.steps.length ?? 0,
         hasDurationSteps: recipe?.steps.some(step => Boolean(step.durationSeconds)) ?? false,
         hasNutritionError: Boolean(nutritionError),
         hasServingError: Boolean(servingsError),
      }),
      [checkedIngredients.size, displayServings, nutritionError, recipe, servingsError],
   );
   const stepPathSnapshot = useMemo<MascotStateSnapshot>(
      () => ({
         recipeTitle: recipe?.title ?? "Recipe",
         totalIngredients: recipe?.ingredients.length ?? 0,
         checkedIngredientCount: 0,
         baseServings: recipe?.servings ?? 1,
         currentServings: recipe?.servings ?? 1,
         totalSteps: recipe?.steps.length ?? 0,
         hasDurationSteps: recipe?.steps.some(step => Boolean(step.durationSeconds)) ?? false,
         hasNutritionError: false,
         hasServingError: false,
      }),
      [recipe],
   );

   const mascotSnapshotRef = useRef(mascotSnapshot);
   useEffect(() => {
      mascotSnapshotRef.current = mascotSnapshot;
   }, [mascotSnapshot]);

   const emitMascotNudge = useCallback(
      (
         context: NudgeContext,
         source: NudgeAnalyticsSource,
         options?: { cooldownMs?: number; now?: number; random?: () => number },
      ) => {
         if (!isMascotNudgesEnabled) {
            trackMascotNudgeSuppressed(context, "feature_disabled", source);
            return null;
         }

         const now = options?.now ?? Date.now();
         const nudgesInWindow = nudgesShownInLastMinuteRef.current.filter(
            (timestamp: number) => now - timestamp < 60_000,
         );
         nudgesShownInLastMinuteRef.current = nudgesInWindow;

         if (nudgesInWindow.length >= mascotMaxPerMinute) {
            trackMascotNudgeSuppressed(context, "rate_limited", source);
            return null;
         }

         const nextNudge = selectMascotNudge(mascotSnapshotRef.current, {
            preferredContext: context,
            recentNudgeIds: recentNudgeIdsRef.current,
            lastShownAt: lastNudgeAtRef.current,
            now,
            random: options?.random,
            cooldownMs: options?.cooldownMs ?? mascotCooldownMs,
         });

         if (!nextNudge) {
            trackMascotNudgeSuppressed(context, "cooldown", source);
            return null;
         }

         setHeroNudge(nextNudge);
         recentNudgeIdsRef.current = appendRecentNudgeIds(recentNudgeIdsRef.current, nextNudge.id);
         lastNudgeAtRef.current = now;
         nudgesShownInLastMinuteRef.current = [...nudgesInWindow, now];
         trackMascotNudgeShown(nextNudge, source);
         return nextNudge;
      },
      [isMascotNudgesEnabled],
   );

   const handleHeroNudgePress = useCallback(() => {
      if (!heroNudge) {
         return;
      }

      trackMascotNudgeInteracted(heroNudge, "manual");
      void emitMascotNudge(heroNudge.context, "manual", { cooldownMs: 0 });
   }, [emitMascotNudge, heroNudge]);

   const handleSaveServings = useCallback(() => {
      void savePreferredServings();
   }, [savePreferredServings]);

   const handleAddToGrocery = useCallback(() => {
      if (!recipe) {
         return;
      }

      void (async () => {
         const clientUpdatedAt = Date.now();
         try {
            if (!isOnline) {
               await enqueueOperation({
                  type: "addRecipeIngredientsToActiveList",
                  dedupeKey: `addRecipeIngredientsToActiveList:${recipe._id}`,
                  payload: {
                     recipeId: String(recipe._id),
                     clientUpdatedAt,
                  },
               });
               Alert.alert(
                  "Saved offline",
                  "Ingredients are queued and will sync to groceries once you're online.",
               );
               return;
            }

            const result = await addRecipeIngredientsToActiveList({
               recipeId: recipe._id,
               clientUpdatedAt,
            });
            const detail =
               result.mergedCount > 0
                  ? `${result.addedCount} added, ${result.mergedCount} merged.`
                  : `${result.addedCount} added.`;
            Alert.alert("Added to groceries", detail);
         } catch (error) {
            Alert.alert(
               "Unable to add ingredients",
               error instanceof Error ? error.message : "Please try again.",
            );
         }
      })();
   }, [addRecipeIngredientsToActiveList, enqueueOperation, isOnline, recipe]);

   const handleStartCooking = useCallback(() => {
      if (!recipe) {
         return;
      }
      router.push({
         pathname: "/cook/[id]",
         params: { id: recipe._id },
      });
   }, [recipe, router]);

   const openCookbookSheet = useCallback(() => {
      setCookbookMembershipError(null);
      setIsCookbookSheetOpen(true);
   }, []);

   const closeCookbookSheet = useCallback(() => {
      setIsCookbookSheetOpen(false);
   }, []);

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
               error instanceof Error ? error.message : "Unable to update cookbook assignments.",
            );
         } finally {
            setIsSavingCookbookMembership(false);
         }
      },
      [applySnapshotUpdate, enqueueOperation, isOnline, recipe, setRecipeCookbooks],
   );

   const toggleCookbookMembership = useCallback(
      (cookbookId: Id<"cookbooks">) => {
         setSelectedCookbookIds(current => {
            const exists = current.some(id => id === cookbookId);
            const next = exists
               ? current.filter(id => id !== cookbookId)
               : [...current, cookbookId];
            void persistCookbookMembership(next);
            return next;
         });
      },
      [persistCookbookMembership],
   );

   const selectedCookbookIdSet = useMemo(() => new Set(selectedCookbookIds), [selectedCookbookIds]);
   const assignedCookbooks = useMemo(() => {
      if (availableCookbooks) {
         return availableCookbooks.filter(cookbook => selectedCookbookIdSet.has(cookbook._id));
      }

      return (recipeCookbooks ?? []).filter(cookbook => selectedCookbookIdSet.has(cookbook._id));
   }, [availableCookbooks, recipeCookbooks, selectedCookbookIdSet]);

   const hasAssignedCookbooks = assignedCookbooks.length > 0;
   const activeRecipeId = recipe?._id ?? null;
   const recipeIngredientCount = recipe?.ingredients.length ?? 0;
   const recipeBaseServings = recipe?.servings ?? null;

   const stepPathNudges = useMemo(() => {
      if (!isMascotNudgesEnabled || !recipe) {
         return new Map<number, MascotNudge>();
      }

      const generated = new Map<number, MascotNudge>();
      let generatedRecentNudges: string[] = [];
      let generatedLastShownAt: number | null = null;

      recipe.steps.forEach((_, index) => {
         const isLast = index === recipe.steps.length - 1;
         const shouldShowNudge = index > 0 && index % 2 === 0 && !isLast;
         if (!shouldShowNudge) {
            return;
         }

         const context: NudgeContext =
            index >= recipe.steps.length - 2 ? "streak_milestone" : "step_start";
         const now = 10_000 + index * 12_000;
         const seededRandom = createSeededRandom(`${recipe._id}:${index}:step-nudge`);
         const nudge = selectMascotNudge(stepPathSnapshot, {
            preferredContext: context,
            recentNudgeIds: generatedRecentNudges,
            lastShownAt: generatedLastShownAt,
            now,
            random: seededRandom,
            cooldownMs: 0,
         });

         if (!nudge) {
            return;
         }

         generated.set(index, nudge);
         generatedRecentNudges = appendRecentNudgeIds(generatedRecentNudges, nudge.id);
         generatedLastShownAt = now;
      });

      return generated;
   }, [isMascotNudgesEnabled, recipe, stepPathSnapshot]);

   useEffect(() => {
      if (!activeRecipeId || recipeBaseServings === null) {
         return;
      }

      recentNudgeIdsRef.current = [];
      lastNudgeAtRef.current = null;
      nudgesShownInLastMinuteRef.current = [];
      previousCheckedIngredientsRef.current = 0;
      previousServingsRef.current = recipeBaseServings;
      setHeroNudge(null);

      if (isMascotNudgesEnabled) {
         void emitMascotNudge("recipe_opened", "hero_card", { cooldownMs: 0 });
      }
   }, [activeRecipeId, emitMascotNudge, isMascotNudgesEnabled, recipeBaseServings]);

   useEffect(() => {
      if (!activeRecipeId || !isMascotNudgesEnabled) {
         return;
      }

      const currentCheckedCount = checkedIngredients.size;
      const previousCheckedCount = previousCheckedIngredientsRef.current;
      if (currentCheckedCount === previousCheckedCount) {
         return;
      }

      if (currentCheckedCount > previousCheckedCount) {
         const isMilestone =
            recipeIngredientCount > 0 &&
            (currentCheckedCount === recipeIngredientCount ||
               currentCheckedCount === Math.ceil(recipeIngredientCount / 2));
         void emitMascotNudge(
            isMilestone ? "streak_milestone" : "ingredients_review",
            "ingredients",
         );
      }

      previousCheckedIngredientsRef.current = currentCheckedCount;
   }, [
      activeRecipeId,
      checkedIngredients.size,
      emitMascotNudge,
      isMascotNudgesEnabled,
      recipeIngredientCount,
   ]);

   useEffect(() => {
      if (!activeRecipeId || !isMascotNudgesEnabled || recipeBaseServings === null) {
         return;
      }

      const previousServings = previousServingsRef.current;
      if (previousServings === null) {
         previousServingsRef.current = displayServings;
         return;
      }

      const servingsChanged = previousServings !== displayServings;
      const isAdjustedFromBase = displayServings !== recipeBaseServings;
      if (servingsChanged && isAdjustedFromBase) {
         void emitMascotNudge("servings_adjusted", "servings");
      }

      previousServingsRef.current = displayServings;
   }, [
      activeRecipeId,
      displayServings,
      emitMascotNudge,
      isMascotNudgesEnabled,
      recipeBaseServings,
   ]);

   useEffect(() => {
      if (!isMascotNudgesEnabled) {
         return;
      }

      if (!nutritionError && !servingsError && !cookbookMembershipError) {
         return;
      }

      void emitMascotNudge("error_recovery", "error", { cooldownMs: 0 });
   }, [
      cookbookMembershipError,
      emitMascotNudge,
      isMascotNudgesEnabled,
      nutritionError,
      servingsError,
   ]);

   if (!recipeId) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
            <Text style={styles.errorText}>Invalid recipe id</Text>
            <ChunkyButton
               title="Go Back"
               onPress={handleBack}
               color={colors.coral}
               ledgeColor={colors.coralDark}
               hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
               style={{ width: 120 }}
            />
         </View>
      );
   }

   const isRecipeLoading = isOnline && remoteRecipe === undefined && recipe === null;
   if (isRecipeLoading) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
            <LoadingSpinner messages={["Loading recipe..."]} />
         </View>
      );
   }

   if (!recipe) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
            <Text style={styles.errorText}>
               {isOnline
                  ? "Recipe not found"
                  : "Recipe not available offline yet. Connect to sync it first."}
            </Text>
            <ChunkyButton
               title="Go Back"
               onPress={handleBack}
               color={colors.coral}
               ledgeColor={colors.coralDark}
               hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
               style={{ width: 120 }}
            />
         </View>
      );
   }

   return (
      <View style={styles.container}>
         <View style={styles.fixedBannerContainer}>
            {recipe.imageUrl ? (
               <Image
                  source={{ uri: recipe.imageUrl }}
                  style={styles.heroImage}
                  contentFit="cover"
               />
            ) : (
               <ImagePlaceholder />
            )}
         </View>

         <ChunkyBackButton
            onPress={handleBack}
            style={{
               position: "absolute" as const,
               top: insets.top + spacing.sm,
               left: spacing.lg,
               zIndex: 1000,
            }}
         />

         {isScrolledPastImage ? (
            <View
               style={{
                  position: "absolute" as const,
                  top: 0,
                  left: 0,
                  right: 0,
                  height: insets.top,
                  backgroundColor: "#FFFAF5",
                  zIndex: 999,
               }}
            />
         ) : null}

         <ScrollView
            style={styles.flex}
            contentContainerStyle={scrollContentContainerStyle}
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
         >
            <View style={styles.bannerSpacer} />

            <View style={styles.toyBoxContent}>
               <View style={styles.warmBackground} />
               <View style={styles.expansionHeader}>
                  <View style={styles.expansionPill} />
               </View>

               <Animated.View entering={FadeInUp.duration(600).delay(50)}>
                  <RecipeDetailHeaderCard
                     title={recipe.title}
                     source={recipe.source}
                     sourceHost={sourceHost}
                     difficulty={recipe.difficulty}
                     hasAssignedCookbooks={hasAssignedCookbooks}
                     onBookmarkPress={openCookbookSheet}
                  />
               </Animated.View>

               {hasAssignedCookbooks ? (
                  <Animated.View
                     entering={FadeInUp.duration(600).delay(180)}
                     style={styles.sectionContainer}
                  >
                     <RecipeDetailCookbookShelf cookbooks={assignedCookbooks} />
                  </Animated.View>
               ) : null}

               <Animated.View
                  entering={FadeInUp.duration(600).delay(210)}
                  style={styles.sectionContainer}
               >
                  <RecipeDetailPortionControl
                     displayServings={displayServings}
                     decrementDisabled={isSavingServings || displayServings <= 1}
                     incrementDisabled={isSavingServings || displayServings >= 20}
                     isSavingServings={isSavingServings}
                     hasPendingServingChanges={hasPendingServingChanges}
                     onDecrement={decrementServings}
                     onIncrement={incrementServings}
                     onSave={handleSaveServings}
                     servingsError={servingsError}
                  />
               </Animated.View>

               <Animated.View
                  entering={FadeInUp.duration(600).delay(100)}
                  style={styles.featureCardSection}
               >
                  <RecipeDetailFeatureSection
                     heroNudge={heroNudge}
                     isMascotNudgesEnabled={isMascotNudgesEnabled}
                     onHeroNudgePress={handleHeroNudgePress}
                     cookTimeMinutes={recipe.cookTimeMinutes}
                     displayServings={displayServings}
                     xpEstimate={xpEstimate}
                  />
               </Animated.View>

               <Animated.View
                  entering={FadeInUp.duration(600).delay(240)}
                  style={styles.sectionContainer}
               >
                  <RecipeDetailIngredientsSection
                     ingredients={recipe.ingredients}
                     checkedIngredients={checkedIngredients}
                     scaledIngredientQuantityLabels={scaledIngredientQuantityLabels}
                     onToggleIngredient={toggleIngredient}
                  />
               </Animated.View>

               <Animated.View
                  entering={FadeInUp.duration(600).delay(270)}
                  style={styles.sectionContainer}
               >
                  <RecipeDetailStepsSection
                     steps={recipe.steps}
                     inferredMethods={inferredMethods}
                     stepPathNudges={stepPathNudges}
                     isMascotNudgesEnabled={isMascotNudgesEnabled}
                  />
               </Animated.View>

               <Animated.View
                  entering={FadeInUp.duration(600).delay(300)}
                  style={styles.sectionContainer}
               >
                  <NutritionSection
                     nutrition={recipe.nutrition}
                     baseServings={recipe.servings}
                     currentServings={displayServings}
                     loading={isNutritionLoading && !recipe.nutrition}
                     errorMessage={nutritionError ?? servingsError}
                  />
               </Animated.View>
            </View>
         </ScrollView>

         <RecipeDetailActionsBar
            insetBottom={insets.bottom}
            onAddToGrocery={handleAddToGrocery}
            onStartCooking={handleStartCooking}
         />

         <CookbookBottomSheet visible={isCookbookSheetOpen} onClose={closeCookbookSheet}>
            <RecipeDetailCookbookSheetContent
               availableCookbooks={availableCookbooks}
               selectedCookbookIdSet={selectedCookbookIdSet}
               onToggleCookbook={toggleCookbookMembership}
               isSaving={isSavingCookbookMembership}
               errorMessage={cookbookMembershipError}
            />
         </CookbookBottomSheet>
      </View>
   );
}

const styles = StyleSheet.create({
   flex: {
      flex: 1,
   },
   container: {
      flex: 1,
      backgroundColor: "#FFFAF5",
   },
   loadingContainer: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.lg,
   },
   heroImage: {
      width: "100%",
      height: 300,
   },
   fixedBannerContainer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 300,
   },
   bannerSpacer: {
      height: 260,
   },
   toyBoxContent: {
      paddingHorizontal: spacing.lg,
      gap: spacing.lg,
      marginTop: -spacing.xl * 1.5,
      backgroundColor: "transparent",
      paddingTop: spacing.md,
      paddingBottom: spacing.xl * 2,
   },
   warmBackground: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "#FFFAF5",
      borderTopLeftRadius: 40,
      borderTopRightRadius: 40,
   },
   sectionContainer: {
      gap: spacing.sm,
      marginBottom: spacing.md,
   },
   expansionHeader: {
      width: "100%",
      alignItems: "center",
      paddingVertical: spacing.xs,
   },
   expansionPill: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: "#E0E0E0",
   },
   featureCardSection: {
      marginVertical: spacing.md,
   },
   errorText: {
      ...typography.body,
      color: colors.textSecondary,
   },
});
