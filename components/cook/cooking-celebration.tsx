import { Image, type ImageSource } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeInUp, ZoomIn } from "react-native-reanimated";

import { MyChefIcon } from "@/components/ui/tab-icons/my-chef-icon";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface CookingCelebrationProps {
  recipeName: string;
  totalSteps: number;
  cookTimeMinutes: number;
  sessionStepXpEarned: number;
  completionBonusXpEarned: number;
  mascotSource: ImageSource | null;
  onDone: () => void;
}

function MascotFallback() {
  return (
    <View style={styles.fallbackMascot}>
      <MyChefIcon size={92} focused={true} color={colors.gold} />
    </View>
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
  sessionStepXpEarned,
  completionBonusXpEarned,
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
          <StatItem value={`+${sessionStepXpEarned}`} label="Session XP" />
        </Animated.View>

        {completionBonusXpEarned > 0 ? (
          <Animated.View entering={FadeInUp.delay(760).duration(300)}>
            <Text style={styles.bonusText}>
              First-time completion bonus +{completionBonusXpEarned} XP
            </Text>
          </Animated.View>
        ) : null}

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
  fallbackMascot: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 215, 101, 0.18)",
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
  bonusText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: "700",
    textAlign: "center",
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
