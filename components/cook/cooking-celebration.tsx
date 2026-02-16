import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeInUp, ZoomIn } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface CookingCelebrationProps {
  recipeName: string;
  totalSteps: number;
  cookTimeMinutes: number;
  xpEarned: number;
  mascotSource: string | null;
  onDone: () => void;
}

function MascotFallback() {
  return (
    <Svg width={120} height={120} viewBox="0 0 120 120" fill="none">
      <Circle cx={60} cy={60} r={54} fill={colors.gold} opacity={0.15} />
      <Circle cx={60} cy={60} r={40} fill={colors.gold} opacity={0.1} />
      <Path
        d="M42 72C42 72 48 84 60 84C72 84 78 72 78 72"
        stroke={colors.gold}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Circle cx={45} cy={52} r={5} fill={colors.gold} />
      <Circle cx={75} cy={52} r={5} fill={colors.gold} />
    </Svg>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function calculateXp(totalSteps: number, cookTimeMinutes: number): number {
  return totalSteps * 10 + Math.floor(cookTimeMinutes / 5) * 5;
}

export function CookingCelebration({
  recipeName,
  totalSteps,
  cookTimeMinutes,
  xpEarned,
  mascotSource,
  onDone,
}: CookingCelebrationProps) {
  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.overlay}>
      <View style={styles.content}>
        <Animated.View entering={ZoomIn.delay(200).duration(400)}>
          {mascotSource ? (
            <Image source={mascotSource} style={styles.mascotImage} contentFit="contain" />
          ) : (
            <MascotFallback />
          )}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(450).duration(350)}>
          <Text style={styles.title}>Well Done!</Text>
          <Text style={styles.recipeName}>{recipeName}</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(650).duration(350)} style={styles.statsRow}>
          <StatItem value={String(totalSteps)} label="Steps" />
          <View style={styles.statDivider} />
          <StatItem value={`${cookTimeMinutes}m`} label="Cook Time" />
          <View style={styles.statDivider} />
          <StatItem value={`+${xpEarned}`} label="XP" />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(850).duration(350)} style={styles.buttonContainer}>
          <Pressable onPress={onDone} style={styles.continueButton}>
            <Text style={styles.continueButtonText}>Continue</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.97)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  content: {
    alignItems: "center",
    gap: spacing.xl,
    paddingHorizontal: spacing.xxl,
  },
  mascotImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: "center",
  },
  recipeName: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  statItem: {
    alignItems: "center",
    gap: spacing.xxs,
  },
  statValue: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  statLabel: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: "uppercase",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
  },
  buttonContainer: {
    width: "100%",
    paddingTop: spacing.md,
  },
  continueButton: {
    backgroundColor: colors.gold,
    borderBottomWidth: 3,
    borderBottomColor: colors.goldDark,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  continueButtonText: {
    ...typography.bodyBold,
    color: colors.textInverse,
  },
});
