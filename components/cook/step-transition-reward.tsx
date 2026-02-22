import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut, FadeInDown } from "react-native-reanimated";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface StepTransitionRewardProps {
  visible: boolean;
  headline: string;
  flavorDelta: number;
  textureDelta: number;
  skillXpLabel?: string | null;
  dishProgress: number;
  levelUpLabel?: string;
  variant?: "reward" | "minimal";
  countdownSeconds: number;
  onContinue: () => void;
}

function ProgressBar({ progress }: { progress: number }) {
  const widthPercent = `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%` as `${number}%`;
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: widthPercent }]} />
    </View>
  );
}

function StepTransitionRewardComponent({
  visible,
  headline,
  flavorDelta,
  textureDelta,
  skillXpLabel,
  dishProgress,
  levelUpLabel,
  variant = "reward",
  countdownSeconds,
  onContinue,
}: StepTransitionRewardProps) {
  if (!visible) {
    return null;
  }

  return (
    <Animated.View entering={FadeIn.duration(240)} exiting={FadeOut.duration(220)} style={styles.overlay}>
      <Animated.View entering={FadeInDown.duration(260)} style={styles.card}>
        <Text style={styles.headline}>{headline}</Text>

        {variant === "minimal" ? (
          <View style={styles.compactBlock}>
            <Text style={styles.compactText}>No rewards gained for this step.</Text>
          </View>
        ) : (
          <View style={styles.deltaBlock}>
            <Text style={styles.deltaLine}>Flavor ↑ {flavorDelta}</Text>
            <Text style={styles.deltaLine}>Texture ↑ {textureDelta}</Text>
            {skillXpLabel ? <Text style={styles.deltaLine}>{skillXpLabel}</Text> : null}
          </View>
        )}

        {variant === "reward" ? (
          <View style={styles.progressBlock}>
            <Text style={styles.progressLabel}>Dish Progress</Text>
            <ProgressBar progress={dishProgress} />
          </View>
        ) : null}

        {variant === "reward" && levelUpLabel ? <Text style={styles.levelUp}>{levelUpLabel}</Text> : null}

        <Pressable onPress={onContinue} style={styles.cta}>
          <Text style={styles.ctaText}>Continue ({countdownSeconds})</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

export const StepTransitionReward = memo(StepTransitionRewardComponent);

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(20, 14, 10, 0.52)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 110,
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E8DAC7",
    backgroundColor: "#FFFDF9",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  headline: {
    ...typography.h3,
    color: "#3D2B1F",
    textAlign: "center",
  },
  deltaBlock: {
    gap: spacing.xs,
  },
  compactBlock: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8D9C2",
    backgroundColor: "#FBF3E8",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  compactText: {
    ...typography.body,
    color: "#6C5239",
    textAlign: "center",
    fontWeight: "600",
  },
  deltaLine: {
    ...typography.body,
    color: "#5A4332",
    textAlign: "center",
    fontWeight: "700",
  },
  progressBlock: {
    gap: spacing.xs,
  },
  progressLabel: {
    ...typography.caption,
    color: "#7B5F46",
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    fontWeight: "700",
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: "#EFE7DA",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#C79A53",
    borderRadius: 999,
  },
  levelUp: {
    ...typography.bodyBold,
    color: "#6C4E22",
    textAlign: "center",
  },
  cta: {
    marginTop: spacing.sm,
    borderRadius: 999,
    backgroundColor: colors.primaryDark,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  ctaText: {
    ...typography.bodyBold,
    color: "white",
  },
});
