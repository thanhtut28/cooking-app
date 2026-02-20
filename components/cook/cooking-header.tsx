import { Image, type ImageSource } from "expo-image";
import { memo, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
   cancelAnimation,
   useAnimatedStyle,
   useSharedValue,
   withRepeat,
   withSequence,
   withTiming,
} from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";

import { MyChefIcon } from "@/components/ui/tab-icons/my-chef-icon";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface CookingHeaderProps {
   recipeTitle: string;
   servingsLabel?: string;
   mascotSource: ImageSource | null;
   activeStepIndex: number;
   totalSteps: number;
   accentColor: string;
   onClose: () => void;
   waveDetectionEnabled?: boolean;
   onToggleWaveDetection?: () => void;
   paddingTop?: number;
}

function CloseIcon() {
   return (
      <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
         <Line
            x1={5}
            y1={5}
            x2={15}
            y2={15}
            stroke={colors.background}
            strokeWidth={2.4}
            strokeLinecap="round"
         />
         <Line
            x1={15}
            y1={5}
            x2={5}
            y2={15}
            stroke={colors.background}
            strokeWidth={2.4}
            strokeLinecap="round"
         />
      </Svg>
   );
}

function WaveIndicatorDot({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
   const opacity = useSharedValue(enabled ? 1 : 1);

   useEffect(() => {
      if (enabled) {
         opacity.value = withRepeat(
            withSequence(withTiming(0.4, { duration: 800 }), withTiming(1, { duration: 800 })),
            -1,
            false,
         );
      } else {
         cancelAnimation(opacity);
         opacity.value = 1;
      }
   }, [enabled, opacity]);

   const animatedStyle = useAnimatedStyle(() => ({
      opacity: enabled ? opacity.value : 1,
   }));

   return (
      <Pressable onPress={onToggle} hitSlop={12} style={styles.waveDotPressable}>
         <Animated.View
            style={[
               styles.waveDot,
               { backgroundColor: enabled ? colors.textInverse : "rgba(255,255,255,0.4)" },
               animatedStyle,
            ]}
         />
      </Pressable>
   );
}

function MascotFallback({ accentColor }: { accentColor: string }) {
   return (
      <View style={[styles.fallbackMascot, { borderColor: accentColor }]}>
         <MyChefIcon size={30} focused={true} color={colors.textInverse} />
      </View>
   );
}

function CookingHeaderComponent({
   recipeTitle,
   servingsLabel,
   mascotSource,
   activeStepIndex,
   totalSteps,
   accentColor,
   onClose,
   waveDetectionEnabled,
   onToggleWaveDetection,
   paddingTop,
}: CookingHeaderProps) {
   return (
      <View style={[styles.container, paddingTop != null && { paddingTop }]}>
         <View style={styles.row}>
            <Pressable onPress={onClose} style={styles.closeButton} hitSlop={8}>
               <CloseIcon />
            </Pressable>

            <View style={styles.center}>
               {mascotSource ? (
                  <Image source={mascotSource} style={styles.mascot} contentFit="contain" />
               ) : (
                  <MascotFallback accentColor={accentColor} />
               )}
               <View style={styles.titleWrap}>
                  <Text style={styles.title} numberOfLines={1}>
                     {recipeTitle}
                  </Text>
                  {servingsLabel ? (
                     <Text style={styles.servingsLabel} numberOfLines={1}>
                        {servingsLabel}
                     </Text>
                  ) : null}
               </View>
            </View>

            {onToggleWaveDetection != null && (
               <WaveIndicatorDot
                  enabled={waveDetectionEnabled ?? false}
                  onToggle={onToggleWaveDetection}
               />
            )}

            <View style={[styles.stepPill, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
               <Text style={[styles.stepPillText, { color: colors.textInverse }]}>
                  {activeStepIndex + 1}/{totalSteps}
               </Text>
            </View>
         </View>

         <View style={styles.progressContainer}>
            {Array.from({ length: totalSteps }, (_, i) => (
               <View
                  key={i}
                  style={[
                     styles.progressSegment,
                     i <= activeStepIndex && { backgroundColor: colors.textInverse, opacity: 1 },
                     i > activeStepIndex && styles.progressSegmentInactive,
                  ]}
               />
            ))}
         </View>
      </View>
   );
}

export const CookingHeader = memo(CookingHeaderComponent);

const styles = StyleSheet.create({
   container: {
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.md,
      gap: spacing.sm,
   },
   row: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
   },
   closeButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.2)",
      alignItems: "center",
      justifyContent: "center",
   },
   center: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
   },
   mascot: {
      width: 40,
      height: 40,
      borderRadius: 20,
   },
   fallbackMascot: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(255,255,255,0.2)",
      borderWidth: 1,
   },
   title: {
      ...typography.h3,
      fontSize: 15,
      color: colors.textInverse,
      flex: 1,
   },
   titleWrap: {
      flex: 1,
      gap: 2,
   },
   servingsLabel: {
      ...typography.caption,
      color: colors.textInverse,
      opacity: 0.9,
      fontSize: 11,
      fontWeight: "600",
   },
   stepPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: 10,
   },
   stepPillText: {
      ...typography.label,
      fontWeight: "800",
      fontSize: 12,
   },
   progressContainer: {
      flexDirection: "row",
      gap: 3,
   },
   progressSegment: {
      flex: 1,
      height: 5,
      borderRadius: 3,
   },
   progressSegmentInactive: {
      backgroundColor: "rgba(255,255,255,0.3)",
   },
   waveDotPressable: {
      padding: 4,
   },
   waveDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
   },
});
