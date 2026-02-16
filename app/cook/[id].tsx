import { useQuery } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  CookingCelebration,
  calculateXp,
} from "@/components/cook/cooking-celebration";
import { CookingHeader } from "@/components/cook/cooking-header";
import { WaveDetectionOverlay } from "@/components/cook/wave-detection-overlay";
import { CookingStepCard } from "@/components/cook/cooking-step-card";
import { CookingTimerDisplay } from "@/components/cook/cooking-timer-display";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useCookingTimer } from "@/lib/hooks/use-cooking-timer";
import { getEffectiveServings } from "@/lib/utils/servings-scale";

function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case "easy":
      return colors.green;
    case "medium":
      return colors.gold;
    case "hard":
    default:
      return colors.coral;
  }
}

export default function FullCookingModeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = typeof id === "string" ? (id as Id<"recipes">) : null;

  const recipe = useQuery(
    api.recipes.getRecipe.getRecipe,
    recipeId ? { recipeId } : "skip"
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
    inferredMethods,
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
  const toggleWaveDetection = useCallback(() => {
    setWaveDetectionEnabled((prev) => !prev);
  }, []);
  const disableWaveDetection = useCallback(() => {
    setWaveDetectionEnabled(false);
  }, []);

  const handleWaveDetected = useCallback(() => {
    if (canGoNext) {
      goNext();
    }
  }, [canGoNext, goNext]);

  // Detect when last step timer completes
  const isLastStepDone =
    isHydrated &&
    isLastStep &&
    timerRemaining !== null &&
    timerRemaining <= 0 &&
    !timerRunning;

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

  const accentColor = getDifficultyColor(recipe.difficulty);
  const effectiveServings = getEffectiveServings(
    recipe.servings,
    recipe.preferredServings
  );
  const servingsLabel = `Serves ${effectiveServings}`;

  if (stepCount === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <CookingHeader
          recipeTitle={recipe.title}
          servingsLabel={servingsLabel}
          mascotSource={null}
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
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <WaveDetectionOverlay
        enabled={waveDetectionEnabled}
        onWaveDetected={handleWaveDetected}
        canGoNext={canGoNext}
        onDenied={disableWaveDetection}
      />
      <View style={styles.warmBackground} />

      {/* Zone 1: Header */}
      <CookingHeader
        recipeTitle={recipe.title}
        servingsLabel={servingsLabel}
        mascotSource={null}
        activeStepIndex={activeStepIndex}
        totalSteps={stepCount}
        accentColor={accentColor}
        onClose={handleClose}
        waveDetectionEnabled={waveDetectionEnabled}
        onToggleWaveDetection={toggleWaveDetection}
      />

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
      <View
        style={[styles.stepZone, { paddingBottom: insets.bottom + spacing.lg }]}
      >
        <CookingStepCard
          steps={recipeSteps}
          methods={inferredMethods}
          activeStepIndex={activeStepIndex}
          accentColor={accentColor}
          onSwipeNext={goNext}
          onSwipePrevious={goPrevious}
        />
      </View>

      {/* Celebration Overlay */}
      {showCelebration && (
        <CookingCelebration
          recipeName={recipe.title}
          totalSteps={stepCount}
          cookTimeMinutes={recipe.cookTimeMinutes}
          xpEarned={calculateXp(stepCount, recipe.cookTimeMinutes)}
          mascotSource={null}
          onDone={handleCelebrationDone}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  stepZone: {
    maxHeight: "40%",
    paddingHorizontal: spacing.lg,
  },
});
