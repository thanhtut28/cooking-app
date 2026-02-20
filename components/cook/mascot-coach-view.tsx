import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { GamifiedTimer } from "@/components/cook/gamified-timer";
import { CookingMethodAnimation } from "@/components/cook/method-animations/cooking-method-animation";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";

interface MascotCoachViewProps {
   activeStepIndex: number;
   stepsCount: number;
   accentColor: string;
   method: CookingMethod;
   methodLabel: string;
   swipeOffsetX: SharedValue<number>;
   stepTiming: {
      durationSeconds: number | null;
      timerEndAtMs: number | null;
      pausedRemainingSeconds: number | null;
      isRunning: boolean;
   };
   timerRemaining: number | null;
   onToggleTimer: () => void;
   onResetTimer: () => void;
}

function MascotCoachViewComponent({
   activeStepIndex,
   stepsCount,
   accentColor,
   method,
   methodLabel,
   swipeOffsetX,
   stepTiming,
   timerRemaining,
   onToggleTimer,
   onResetTimer,
}: MascotCoachViewProps) {
   const swipeStyle = useAnimatedStyle(() => {
      return {
         transform: [{ translateX: swipeOffsetX.value }],
         opacity: interpolate(Math.abs(swipeOffsetX.value), [0, 150], [1, 0], "clamp"),
      };
   });

   return (
      <Animated.View style={[styles.container, swipeStyle]}>
         <View style={styles.animationContainer}>
            <View style={[styles.methodPill, { backgroundColor: accentColor + "20" }]}>
               <Text style={[styles.methodPillText, { color: accentColor }]}>
                  STEP {activeStepIndex + 1} OF {stepsCount} — {methodLabel.toUpperCase()}
               </Text>
            </View>
            <CookingMethodAnimation method={method} accentColor={accentColor} size={280} />

            <GamifiedTimer
               timerRemaining={timerRemaining}
               durationSeconds={stepTiming.durationSeconds}
               timerEndAtMs={stepTiming.timerEndAtMs}
               pausedRemainingSeconds={stepTiming.pausedRemainingSeconds}
               isRunning={stepTiming.isRunning}
               accentColor={accentColor}
               onToggleTimer={onToggleTimer}
               onResetTimer={onResetTimer}
            />
         </View>
      </Animated.View>
   );
}

export const MascotCoachView = memo(MascotCoachViewComponent);

const styles = StyleSheet.create({
   container: {
      flex: 1,
      justifyContent: "center",
      paddingVertical: spacing.xl,
      paddingHorizontal: spacing.md,
   },
   animationContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 300,
   },
   methodPill: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: 16,
      marginBottom: spacing.xl,
   },
   methodPillText: {
      ...typography.label,
      fontWeight: "800",
      fontSize: 14,
      letterSpacing: 1,
   },
});
