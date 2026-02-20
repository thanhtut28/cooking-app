import { useMutation, useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CookingCelebration } from "@/components/cook/cooking-celebration";
import { CookingHeader } from "@/components/cook/cooking-header";
import { IngredientsBottomSheet } from "@/components/cook/ingredients-bottom-sheet";
import { MascotCoachView } from "@/components/cook/mascot-coach-view";
import { NarratorChatUI } from "@/components/cook/narrator-chat-ui";
import { WaveDetectionOverlay } from "@/components/cook/wave-detection-overlay";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useCookingTimer } from "@/lib/hooks/use-cooking-timer";
import { resolveMascotImageSource } from "@/lib/mascot/catalog";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import { getRecipeFromSnapshot } from "@/lib/offline/snapshot-selectors";
import { getDeviceTimezone } from "@/lib/utils/device-timezone";
import { getEffectiveServings, getScaledQuantityUnitLabel } from "@/lib/utils/servings-scale";

const SWIPE_THRESHOLD = 80;
const SWIPE_EXIT_DISTANCE = 300;
const SWIPE_SPRING_CONFIG = { damping: 20, stiffness: 200, mass: 0.8 };

export default function FullCookingModeScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const { enqueueOperation, isOnline, snapshot } = useOfflineSync();
   const { id } = useLocalSearchParams<{ id: string }>();
   const recipeId = typeof id === "string" ? (id as Id<"recipes">) : null;
   const recordRecipeCompleted = useMutation(
      api.gamification.recordRecipeCompleted.recordRecipeCompleted,
   );

   const remoteRecipe = useQuery(
      api.recipes.getRecipe.getRecipe,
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
   const activeMascot = useQuery(
      api.mascots.getCurrentMascot.getCurrentMascot,
      isOnline ? {} : "skip",
   );
   const mascotSource = useMemo(
      () => (activeMascot?.isDefault ? null : resolveMascotImageSource(activeMascot?.animal)),
      [activeMascot?.animal, activeMascot?.isDefault],
   );

   const recipeSteps = useMemo(() => recipe?.steps ?? [], [recipe?.steps]);

   const timer = useCookingTimer(recipeId, recipeSteps);
   const {
      activeStepIndex,
      canGoNext,
      currentMethod,
      currentMethodLabel,
      currentStepTiming,
      finishCooking,
      goNext,
      goPrevious,
      isHydrated,
      isLastStep,
      resetTimer,
      stepCount,
      timerRemaining,
      timerRunning,
      toggleTimer,
   } = timer;

   const [showCelebration, setShowCelebration] = useState(false);
   const celebrationTriggeredRef = useRef(false);
   const [completionXpEarned, setCompletionXpEarned] = useState(0);
   const [isRecordingCompletion, setIsRecordingCompletion] = useState(false);
   const [waveDetectionEnabled, setWaveDetectionEnabled] = useState(false);
   const [isIngredientsSheetOpen, setIsIngredientsSheetOpen] = useState(false);

   const toggleIngredientsSheet = useCallback(() => {
      setIsIngredientsSheetOpen(prev => !prev);
   }, []);
   const toggleWaveDetection = useCallback(() => {
      setWaveDetectionEnabled(prev => !prev);
   }, []);
   const disableWaveDetection = useCallback(() => {
      setWaveDetectionEnabled(false);
   }, []);

   const handleWaveDetected = useCallback(() => {
      if (canGoNext) {
         goNext();
      }
   }, [canGoNext, goNext]);

   const swipeOffsetX = useSharedValue(0);
   const isFirstStep = activeStepIndex === 0;

   const triggerHaptic = useCallback(() => {
      if (Platform.OS !== "web") {
         void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   }, []);

   const contentSwipeGesture = Gesture.Pan()
      .activeOffsetX([-20, 20])
      .failOffsetY([-12, 12])
      .onUpdate(event => {
         const atLeftBoundary = isFirstStep && event.translationX > 0;
         const atRightBoundary = isLastStep && event.translationX < 0;

         if (atLeftBoundary || atRightBoundary) {
            swipeOffsetX.value = event.translationX * 0.3;
         } else {
            swipeOffsetX.value = event.translationX;
         }
      })
      .onEnd(event => {
         if (event.translationX < -SWIPE_THRESHOLD && canGoNext) {
            swipeOffsetX.value = withTiming(-SWIPE_EXIT_DISTANCE, { duration: 150 }, finished => {
               if (!finished) return;
               runOnJS(triggerHaptic)();
               runOnJS(goNext)();
               swipeOffsetX.value = 0;
            });
         } else if (event.translationX > SWIPE_THRESHOLD && !isFirstStep) {
            swipeOffsetX.value = withTiming(SWIPE_EXIT_DISTANCE, { duration: 150 }, finished => {
               if (!finished) return;
               runOnJS(triggerHaptic)();
               runOnJS(goPrevious)();
               swipeOffsetX.value = 0;
            });
         } else {
            swipeOffsetX.value = withSpring(0, SWIPE_SPRING_CONFIG);
         }
      });

   // Detect when last step timer completes
   const isLastStepDone =
      isHydrated && isLastStep && timerRemaining !== null && timerRemaining <= 0 && !timerRunning;

   const queueRecipeCompletedOffline = useCallback(
      async (input: { clientEventId: string; occurredAt: number; timezone?: string }) => {
         if (!recipeId) {
            return;
         }

         await enqueueOperation({
            type: "recordRecipeCompleted",
            dedupeKey: `recordRecipeCompleted:${input.clientEventId}`,
            payload: {
               recipeId: String(recipeId),
               clientEventId: input.clientEventId,
               timezone: input.timezone,
               occurredAt: input.occurredAt,
            },
         });
      },
      [enqueueOperation, recipeId],
   );

   const triggerCompletionFlow = useCallback(async () => {
      if (!recipeId || isRecordingCompletion || celebrationTriggeredRef.current) {
         return;
      }

      celebrationTriggeredRef.current = true;
      setIsRecordingCompletion(true);
      const occurredAt = Date.now();
      const timezone = getDeviceTimezone();
      const clientEventId = `cook-${String(recipeId)}-${occurredAt}-${Math.random()
         .toString(36)
         .slice(2, 8)}`;

      let xpEarned = 0;
      try {
         if (!isOnline) {
            await queueRecipeCompletedOffline({ clientEventId, occurredAt, timezone });
         } else {
            try {
               const result = await recordRecipeCompleted({
                  recipeId,
                  timezone,
                  source: "full_cook_finish",
                  clientEventId,
                  occurredAt,
               });
               xpEarned = result.xpDelta;
            } catch {
               await queueRecipeCompletedOffline({ clientEventId, occurredAt, timezone });
            }
         }
      } finally {
         setCompletionXpEarned(xpEarned);
         setShowCelebration(true);
         setIsRecordingCompletion(false);
      }
   }, [
      isOnline,
      isRecordingCompletion,
      queueRecipeCompletedOffline,
      recipeId,
      recordRecipeCompleted,
   ]);

   useEffect(() => {
      if (!isLastStepDone || celebrationTriggeredRef.current) return;
      void triggerCompletionFlow();
   }, [isLastStepDone, triggerCompletionFlow]);

   useEffect(() => {
      celebrationTriggeredRef.current = false;
      setShowCelebration(false);
      setCompletionXpEarned(0);
      setIsRecordingCompletion(false);
   }, [recipeId]);

   const handleCelebrationDone = useCallback(() => {
      finishCooking();
      router.back();
   }, [finishCooking, router]);

   const handleClose = useCallback(() => {
      finishCooking();
      router.back();
   }, [finishCooking, router]);

   const handleNarratorNext = useCallback(() => {
      triggerHaptic();
      goNext();
   }, [goNext, triggerHaptic]);

   const handleNarratorFinish = useCallback(() => {
      void triggerCompletionFlow();
   }, [triggerCompletionFlow]);

   if (!recipeId) {
      return (
         <View style={[styles.centerState, { paddingTop: insets.top }]}>
            <Text style={styles.errorText}>Invalid recipe id</Text>
            <Button
               title="Go Back"
               onPress={() => router.back()}
               variant="secondary"
               color={colors.coral}
            />
         </View>
      );
   }

   const isRecipeLoading = isOnline && remoteRecipe === undefined && recipe === null;
   if (isRecipeLoading) {
      return (
         <View style={[styles.centerState, { paddingTop: insets.top }]}>
            <LoadingSpinner messages={["Loading cooking mode..."]} />
         </View>
      );
   }

   if (!recipe) {
      return (
         <View style={[styles.centerState, { paddingTop: insets.top }]}>
            <Text style={styles.errorText}>
               {isOnline
                  ? "Recipe not found"
                  : "Recipe not available offline yet. Connect to sync it first."}
            </Text>
            <Button
               title="Go Back"
               onPress={() => router.back()}
               variant="secondary"
               color={colors.coral}
            />
         </View>
      );
   }

   const accentColor = colors.primary;
   const effectiveServings = getEffectiveServings(recipe.servings, recipe.preferredServings);
   const servingsLabel = `Serves ${effectiveServings}`;

   const scaledIngredientLabels = recipe.ingredients.map(ingredient =>
      getScaledQuantityUnitLabel(
         ingredient.quantity,
         ingredient.unit,
         recipe.servings,
         effectiveServings,
      ),
   );

   if (stepCount === 0) {
      return (
         <View style={[styles.container, { paddingTop: insets.top }]}>
            <CookingHeader
               recipeTitle={recipe.title}
               servingsLabel={servingsLabel}
               mascotSource={mascotSource}
               activeStepIndex={0}
               totalSteps={0}
               accentColor={accentColor}
               onClose={() => router.back()}
               waveDetectionEnabled={waveDetectionEnabled}
               onToggleWaveDetection={toggleWaveDetection}
            />
            <View style={styles.emptyState}>
               <Text style={styles.errorText}>No steps available for this recipe.</Text>
            </View>
         </View>
      );
   }

   if (!isHydrated) {
      return (
         <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.syncState}>
               <LoadingSpinner messages={["Syncing timer..."]} />
            </View>
         </View>
      );
   }

   return (
      <View style={styles.container}>
         <StatusBar style="light" backgroundColor={colors.primary} translucent />
         <WaveDetectionOverlay
            enabled={waveDetectionEnabled}
            onWaveDetected={handleWaveDetected}
            canGoNext={canGoNext}
            onDenied={disableWaveDetection}
         />

         {/* Zone 1: Header */}
         <CookingHeader
            recipeTitle={recipe.title}
            servingsLabel={servingsLabel}
            mascotSource={mascotSource}
            activeStepIndex={activeStepIndex}
            totalSteps={stepCount}
            accentColor={accentColor}
            onClose={handleClose}
            waveDetectionEnabled={waveDetectionEnabled}
            onToggleWaveDetection={toggleWaveDetection}
            paddingTop={insets.top}
         />

         <GestureDetector gesture={contentSwipeGesture}>
            <View style={styles.content}>
               <View style={styles.warmBackground} />
               <ScrollView
                  style={styles.contentScroll}
                  contentContainerStyle={[
                     styles.contentScrollContainer,
                     { paddingBottom: insets.bottom + spacing.lg },
                  ]}
                  showsVerticalScrollIndicator={false}
               >
                  <MascotCoachView
                     key={activeStepIndex}
                     activeStepIndex={activeStepIndex}
                     stepsCount={stepCount}
                     accentColor={accentColor}
                     method={currentMethod}
                     methodLabel={currentMethodLabel}
                     swipeOffsetX={swipeOffsetX}
                     stepTiming={currentStepTiming}
                     timerRemaining={timerRemaining}
                     onToggleTimer={toggleTimer}
                     onResetTimer={resetTimer}
                  />
               </ScrollView>
            </View>
         </GestureDetector>

         {/* Zone 4: Game Narrator UI */}
         <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.primary }}>
            <NarratorChatUI
               badgeLabel={currentMethodLabel}
               instruction={recipeSteps[activeStepIndex]?.instruction || ""}
               mascotSource={mascotSource}
               accentColor={accentColor}
               isLastStep={isLastStep}
               canGoNext={canGoNext}
               onNext={handleNarratorNext}
               onFinishCooking={handleNarratorFinish}
               onToggleIngredients={toggleIngredientsSheet}
            />
         </View>

         {/* Ingredients Sheet */}
         <IngredientsBottomSheet
            visible={isIngredientsSheetOpen}
            onClose={() => setIsIngredientsSheetOpen(false)}
            ingredients={recipe.ingredients}
            quantityLabels={scaledIngredientLabels}
         />

         {/* Celebration Overlay */}
         {showCelebration && (
            <CookingCelebration
               recipeName={recipe.title}
               totalSteps={stepCount}
               cookTimeMinutes={recipe.cookTimeMinutes}
               xpEarned={completionXpEarned}
               mascotSource={mascotSource}
               onDone={handleCelebrationDone}
            />
         )}
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      backgroundColor: colors.primary,
   },
   content: {
      flex: 1,
      overflow: "hidden",
   },
   contentScroll: {
      flex: 1,
   },
   contentScrollContainer: {
      paddingTop: spacing.lg,
      paddingHorizontal: spacing.lg,
      gap: spacing.lg,
   },
   warmBackground: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "#FFFAF5",
   },
   centerState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: spacing.lg,
      backgroundColor: colors.background,
      paddingHorizontal: spacing.xl,
   },
   syncState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: spacing.xl,
   },
   emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
   },
   errorText: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: "center",
   },
});
