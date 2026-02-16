import * as Haptics from "expo-haptics";
import { memo, useCallback, useEffect } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Badge } from "@/components/ui/badge";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Doc } from "@/convex/_generated/dataModel";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";
import { formatCookingMethodLabel } from "@/lib/utils/infer-cooking-method";
import { formatSeconds } from "@/lib/utils/format-time";

type RecipeStep = Doc<"recipes">["steps"][number];

interface CookingStepCardProps {
  steps: RecipeStep[];
  methods: CookingMethod[];
  activeStepIndex: number;
  accentColor: string;
  onSwipeNext: () => void;
  onSwipePrevious: () => void;
}

const SWIPE_THRESHOLD = 80;
const SPRING_CONFIG = { damping: 20, stiffness: 200, mass: 0.8 };

function getDifficultyBadgeVariant(method: CookingMethod): "easy" | "medium" | "hard" {
  switch (method) {
    case "grilling":
    case "frying":
      return "hard";
    case "sauteing":
    case "baking":
    case "boiling":
    case "steaming":
      return "medium";
    default:
      return "easy";
  }
}

function CookingStepCardComponent({
  steps,
  methods,
  activeStepIndex,
  accentColor,
  onSwipeNext,
  onSwipePrevious,
}: CookingStepCardProps) {
  const translateX = useSharedValue(0);
  const cardOpacity = useSharedValue(1);

  const currentStep = steps[activeStepIndex];
  const currentMethod = methods[activeStepIndex] ?? "generic";
  const isFirstStep = activeStepIndex === 0;
  const isLastStep = activeStepIndex === steps.length - 1;

  const triggerHaptic = useCallback(() => {
    if (Platform.OS !== "web") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, []);

  useEffect(() => {
    cardOpacity.value = 0;
    translateX.value = 0;
    cardOpacity.value = withTiming(1, { duration: 200 });
  }, [activeStepIndex, cardOpacity, translateX]);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((event) => {
      const atLeftBoundary = isFirstStep && event.translationX > 0;
      const atRightBoundary = isLastStep && event.translationX < 0;

      if (atLeftBoundary || atRightBoundary) {
        translateX.value = event.translationX * 0.3;
      } else {
        translateX.value = event.translationX;
      }
    })
    .onEnd((event) => {
      if (event.translationX < -SWIPE_THRESHOLD && !isLastStep) {
        translateX.value = withTiming(-300, { duration: 150 });
        cardOpacity.value = withTiming(0, { duration: 150 });
        runOnJS(triggerHaptic)();
        runOnJS(onSwipeNext)();
      } else if (event.translationX > SWIPE_THRESHOLD && !isFirstStep) {
        translateX.value = withTiming(300, { duration: 150 });
        cardOpacity.value = withTiming(0, { duration: 150 });
        runOnJS(triggerHaptic)();
        runOnJS(onSwipePrevious)();
      } else {
        translateX.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: cardOpacity.value,
  }));

  if (!currentStep) return null;

  const methodLabel = formatCookingMethodLabel(currentMethod);
  const badgeVariant = getDifficultyBadgeVariant(currentMethod);
  const duration = currentStep.durationSeconds;

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.card, animatedCardStyle]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.stepLabel, { color: accentColor }]}>
            STEP {activeStepIndex + 1}
          </Text>
          <Badge label={methodLabel} variant={badgeVariant} />
        </View>

        <ScrollView
          style={styles.instructionScroll}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <Text style={styles.instructionText}>{currentStep.instruction}</Text>
        </ScrollView>

        <View style={styles.cardFooter}>
          {duration != null && (
            <Text style={styles.durationText}>{formatSeconds(duration)}</Text>
          )}
          <Text style={styles.swipeHint}>swipe to navigate</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

export const CookingStepCard = memo(CookingStepCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: spacing.xl,
    maxHeight: "100%",
    borderWidth: 1.2,
    borderColor: "#E2E8F0",
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepLabel: {
    ...typography.label,
    fontWeight: "900",
    fontSize: 13,
    letterSpacing: 1,
  },
  instructionScroll: {
    flexShrink: 1,
  },
  instructionText: {
    ...typography.cookingStep,
    color: colors.textPrimary,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  durationText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  swipeHint: {
    ...typography.label,
    color: colors.border,
    fontStyle: "italic",
    fontSize: 11,
  },
});
