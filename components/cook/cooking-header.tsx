import { Image } from "expo-image";
import { memo, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import Svg, { Circle, Line, Path } from "react-native-svg";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface CookingHeaderProps {
  recipeTitle: string;
  servingsLabel?: string;
  mascotSource: string | null;
  activeStepIndex: number;
  totalSteps: number;
  accentColor: string;
  onClose: () => void;
  waveDetectionEnabled?: boolean;
  onToggleWaveDetection?: () => void;
}

function CloseIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
      <Line x1={5} y1={5} x2={15} y2={15} stroke={colors.textSecondary} strokeWidth={2.4} strokeLinecap="round" />
      <Line x1={15} y1={5} x2={5} y2={15} stroke={colors.textSecondary} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

function WaveIndicatorDot({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  const opacity = useSharedValue(enabled ? 1 : 1);

  useEffect(() => {
    if (enabled) {
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.4, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        false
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
          { backgroundColor: enabled ? colors.green : colors.grey },
          animatedStyle,
        ]}
      />
    </Pressable>
  );
}

function MascotFallback({ accentColor }: { accentColor: string }) {
  return (
    <Svg width={40} height={40} viewBox="0 0 40 40" fill="none">
      <Circle cx={20} cy={20} r={18} fill={accentColor} opacity={0.15} />
      <Path
        d="M14 24C14 24 16 28 20 28C24 28 26 24 26 24"
        stroke={accentColor}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Circle cx={15} cy={17} r={2} fill={accentColor} />
      <Circle cx={25} cy={17} r={2} fill={accentColor} />
    </Svg>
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
}: CookingHeaderProps) {
  return (
    <View style={styles.container}>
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

        <View style={[styles.stepPill, { backgroundColor: accentColor + "18" }]}>
          <Text style={[styles.stepPillText, { color: accentColor }]}>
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
              i < activeStepIndex && { backgroundColor: accentColor },
              i === activeStepIndex && { backgroundColor: accentColor, opacity: 0.7 },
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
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
    backgroundColor: colors.surface,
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
  title: {
    ...typography.h3,
    fontSize: 15,
    color: colors.textPrimary,
    flex: 1,
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  servingsLabel: {
    ...typography.caption,
    color: colors.textSecondary,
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
    backgroundColor: colors.border,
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
