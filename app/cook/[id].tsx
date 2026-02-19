import { useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FridgeFilledIcon } from "@/components/cook/cook-icons";
import { CookingCelebration, calculateXp } from "@/components/cook/cooking-celebration";
import { CookingHeader } from "@/components/cook/cooking-header";
import { CookingStepCard } from "@/components/cook/cooking-step-card";
import { CookingTimerDisplay } from "@/components/cook/cooking-timer-display";
import { IngredientsBottomSheet } from "@/components/cook/ingredients-bottom-sheet";
import { WaveDetectionOverlay } from "@/components/cook/wave-detection-overlay";
import { Button } from "@/components/ui/button";
import { ChunkyButton } from "@/components/ui/chunky";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useCookingTimer } from "@/lib/hooks/use-cooking-timer";
import { resolveMascotImageSource } from "@/lib/mascot/catalog";
import { getEffectiveServings, getScaledQuantityUnitLabel } from "@/lib/utils/servings-scale";

const SWIPE_THRESHOLD = 80;
const SWIPE_EXIT_DISTANCE = 300;
const SWIPE_SPRING_CONFIG = { damping: 20, stiffness: 200, mass: 0.8 };

export default function FullCookingModeScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const { id } = useLocalSearchParams<{ id: string }>();
   const recipeId = typeof id === "string" ? (id as Id<"recipes">) : null;

   const recipe = useQuery(api.recipes.getRecipe.getRecipe, recipeId ? { recipeId } : "skip");
   const activeMascot = useQuery(api.mascots.getCurrentMascot.getCurrentMascot, {});
   const mascotSource = useMemo(
      () =>
         activeMascot?.isDefault
            ? null
            : resolveMascotImageSource(activeMascot?.animal),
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
            swipeOffsetX.value = withTiming(
               -SWIPE_EXIT_DISTANCE,
               { duration: 150 },
               finished => {
                  if (!finished) return;
                  runOnJS(triggerHaptic)();
                  runOnJS(goNext)();
                  swipeOffsetX.value = 0;
               },
            );
         } else if (event.translationX > SWIPE_THRESHOLD && !isFirstStep) {
            swipeOffsetX.value = withTiming(
               SWIPE_EXIT_DISTANCE,
               { duration: 150 },
               finished => {
                  if (!finished) return;
                  runOnJS(triggerHaptic)();
                  runOnJS(goPrevious)();
                  swipeOffsetX.value = 0;
               },
            );
         } else {
            swipeOffsetX.value = withSpring(0, SWIPE_SPRING_CONFIG);
         }
      });

   // Detect when last step timer completes
   const isLastStepDone =
      isHydrated && isLastStep && timerRemaining !== null && timerRemaining <= 0 && !timerRunning;

   useEffect(() => {
      if (!isLastStepDone || celebrationTriggeredRef.current) return;
      celebrationTriggeredRef.current = true;
      setShowCelebration(true);
   }, [isLastStepDone]);

   useEffect(() => {
      celebrationTriggeredRef.current = false;
      setShowCelebration(false);
   }, [recipeId]);

   const handleCelebrationDone = useCallback(() => {
      finishCooking();
      router.back();
   }, [finishCooking, router]);

   const handleClose = useCallback(() => {
      finishCooking();
      router.back();
   }, [finishCooking, router]);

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

   if (recipe === undefined) {
      return (
         <View style={[styles.centerState, { paddingTop: insets.top }]}>
            <LoadingSpinner messages={["Loading cooking mode..."]} />
         </View>
      );
   }

   if (recipe === null) {
      return (
         <View style={[styles.centerState, { paddingTop: insets.top }]}>
            <Text style={styles.errorText}>Recipe not found</Text>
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
                  {/* Zone 2: Timer Display */}
                  <View style={styles.timerZone}>
                     <CookingTimerDisplay
                        method={currentMethod}
                        methodLabel={currentMethodLabel}
                        stepTiming={currentStepTiming}
                        accentColor={accentColor}
                        onToggle={toggleTimer}
                        onReset={resetTimer}
                     />
                  </View>

                  {/* Zone 3: Step Card */}
                  <View style={styles.stepZone}>
                     <CookingStepCard
                        steps={recipeSteps}
                        activeStepIndex={activeStepIndex}
                        accentColor={accentColor}
                        swipeOffsetX={swipeOffsetX}
                     />
                  </View>
               </ScrollView>
            </View>
         </GestureDetector>

         {/* Zone 4: Sticky Bottom Bar */}
         <View style={[styles.stickyBottomBar, { paddingBottom: insets.bottom + spacing.md }]}>
            <Pressable
               onPress={toggleIngredientsSheet}
               style={({ pressed }) => [
                  styles.ingredientsButton,
                  pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] },
               ]}
            >
               <View style={styles.ingredientsButtonLedge} />
               <View style={styles.ingredientsButtonBody}>
                  <FridgeFilledIcon size={24} color={colors.primary} />
               </View>
            </Pressable>

            <View style={styles.actionButtonContainer}>
               <ChunkyButton
                  title="Finished Cooking"
                  onPress={() => setShowCelebration(true)}
                  color={colors.primary}
                  ledgeColor={colors.primaryDark}
                  height={56}
               />
            </View>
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
               xpEarned={calculateXp(stepCount, recipe.cookTimeMinutes)}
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
   timerZone: {
      justifyContent: "flex-start",
   },
   stepZone: {
      marginBottom: spacing.sm,
   },
   stickyBottomBar: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      backgroundColor: "white",
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
      gap: spacing.md,
   },
   ingredientsButton: {
      width: 56,
      height: 56,
   },
   ingredientsButtonLedge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 52,
      borderRadius: 16,
      backgroundColor: "#D0D0D0",
   },
   ingredientsButtonBody: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 52,
      borderRadius: 16,
      backgroundColor: "#FFFFFF",
      borderWidth: 1.5,
      borderColor: "rgba(0,0,0,0.05)",
      alignItems: "center",
      justifyContent: "center",
   },
   actionButtonContainer: {
      flex: 1,
   },
});
