import { memo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Doc } from "@/convex/_generated/dataModel";
import { formatSeconds } from "@/lib/utils/format-time";

type RecipeStep = Doc<"recipes">["steps"][number];

interface CookingStepCardProps {
   steps: RecipeStep[];
   activeStepIndex: number;
   accentColor: string;
   swipeOffsetX: SharedValue<number>;
}

function CookingStepCardComponent({
   steps,
   activeStepIndex,
   accentColor,
   swipeOffsetX,
}: CookingStepCardProps) {
   const [cardWidth, setCardWidth] = useState(0);

   const currentStep = steps[activeStepIndex];
   const previousStep = activeStepIndex > 0 ? steps[activeStepIndex - 1] : null;
   const nextStep =
      activeStepIndex < steps.length - 1 ? steps[activeStepIndex + 1] : null;

   const currentCardStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: swipeOffsetX.value }],
   }));
   const previousCardStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: swipeOffsetX.value - cardWidth }],
   }));
   const nextCardStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: swipeOffsetX.value + cardWidth }],
   }));

   if (!currentStep) return null;

   return (
      <View
         style={styles.viewport}
         onLayout={event => {
            const nextWidth = event.nativeEvent.layout.width;
            if (nextWidth > 0 && nextWidth !== cardWidth) {
               setCardWidth(nextWidth);
            }
         }}
      >
         {previousStep && (
            <Animated.View
               pointerEvents="none"
               style={[styles.overlayCard, previousCardStyle]}
            >
               <StepCardBody
                  step={previousStep}
                  stepNumber={activeStepIndex}
                  accentColor={accentColor}
               />
            </Animated.View>
         )}

         {nextStep && (
            <Animated.View
               pointerEvents="none"
               style={[styles.overlayCard, nextCardStyle]}
            >
               <StepCardBody
                  step={nextStep}
                  stepNumber={activeStepIndex + 2}
                  accentColor={accentColor}
               />
            </Animated.View>
         )}

         <Animated.View style={currentCardStyle}>
            <StepCardBody
               step={currentStep}
               stepNumber={activeStepIndex + 1}
               accentColor={accentColor}
            />
         </Animated.View>
      </View>
   );
}

export const CookingStepCard = memo(CookingStepCardComponent);

function StepCardBody({
   step,
   stepNumber,
   accentColor,
}: {
   step: RecipeStep;
   stepNumber: number;
   accentColor: string;
}) {
   const duration = step.durationSeconds;

   return (
      <View style={styles.card}>
         <Text style={[styles.stepLabel, { color: accentColor }]}>
            STEP {stepNumber}
         </Text>

         <View style={styles.instructionContainer}>
            <Text style={styles.instructionText}>{step.instruction}</Text>
         </View>

         <View style={styles.cardFooter}>
            {duration != null && (
               <Text style={styles.durationText}>{formatSeconds(duration)}</Text>
            )}
            <Text style={styles.swipeHint}>swipe to navigate</Text>
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   viewport: {
      overflow: "hidden",
      position: "relative",
   },
   overlayCard: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
   },
   card: {
      backgroundColor: "white",
      borderRadius: 24,
      padding: spacing.xl,
      maxHeight: "100%",
      borderWidth: 1.2,
      borderBottomWidth: 4,
      borderColor: "#E2E8F0",
      borderBottomColor: "#E2E8F0",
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
   instructionContainer: {
      marginBottom: spacing.xs,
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
