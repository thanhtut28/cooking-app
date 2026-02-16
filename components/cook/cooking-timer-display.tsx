import { memo, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { CookingMethodAnimation } from "@/components/cook/method-animations/cooking-method-animation";
import { Button } from "@/components/ui/button";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";
import { formatClock } from "@/lib/utils/format-time";

interface CookingTimerDisplayProps {
  method: CookingMethod;
  methodLabel: string;
  stepTiming: {
    durationSeconds: number | null;
    timerEndAtMs: number | null;
    pausedRemainingSeconds: number | null;
    isRunning: boolean;
  };
  accentColor: string;
  onToggle: () => void;
  onReset: () => void;
}

function getProgressColor(ratio: number): string {
  if (ratio > 0.5) return colors.green;
  if (ratio > 0.2) return colors.gold;
  return colors.red;
}

function resolveRemainingSeconds(
  durationSeconds: number | null,
  timerEndAtMs: number | null,
  pausedRemainingSeconds: number | null,
  nowMs: number
): number | null {
  if (durationSeconds === null) return null;
  if (timerEndAtMs !== null) {
    return Math.max(0, Math.ceil((timerEndAtMs - nowMs) / 1000));
  }
  if (pausedRemainingSeconds !== null) {
    return Math.max(
      0,
      Math.min(durationSeconds, Math.ceil(pausedRemainingSeconds))
    );
  }
  return durationSeconds;
}

function CookingTimerDisplayComponent({
  method,
  methodLabel,
  stepTiming,
  accentColor,
  onToggle,
  onReset,
}: CookingTimerDisplayProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
  }, [
    stepTiming.durationSeconds,
    stepTiming.isRunning,
    stepTiming.pausedRemainingSeconds,
    stepTiming.timerEndAtMs,
  ]);

  useEffect(() => {
    if (!stepTiming.isRunning || stepTiming.timerEndAtMs === null) return;

    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 500);

    return () => clearInterval(interval);
  }, [stepTiming.isRunning, stepTiming.timerEndAtMs]);

  const remainingSeconds = useMemo(
    () =>
      resolveRemainingSeconds(
        stepTiming.durationSeconds,
        stepTiming.timerEndAtMs,
        stepTiming.pausedRemainingSeconds,
        nowMs
      ),
    [
      nowMs,
      stepTiming.durationSeconds,
      stepTiming.pausedRemainingSeconds,
      stepTiming.timerEndAtMs,
    ]
  );

  const hasTimer =
    stepTiming.durationSeconds !== null && remainingSeconds !== null;
  const safeDuration = Math.max(stepTiming.durationSeconds ?? 1, 1);
  const safeRemaining = Math.max(remainingSeconds ?? 0, 0);
  const progressRatio = hasTimer ? safeRemaining / safeDuration : 0;
  const progressColor = hasTimer ? getProgressColor(progressRatio) : colors.border;

  return (
    <View style={styles.container}>
      <CookingMethodAnimation method={method} accentColor={accentColor} size={180} />

      <View style={[styles.methodPill, { backgroundColor: accentColor + "18" }]}>
        <Text style={[styles.methodPillText, { color: accentColor }]}>
          {methodLabel}
        </Text>
      </View>

      {hasTimer ? (
        <>
          <Text style={styles.timerDigits}>{formatClock(safeRemaining)}</Text>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                {
                  backgroundColor: progressColor,
                  width: `${progressRatio * 100}%`,
                },
              ]}
            />
          </View>

          <View style={styles.controls}>
            <Button
              title={stepTiming.isRunning ? "Pause" : "Start"}
              onPress={onToggle}
              variant="primary"
              color={accentColor}
              style={styles.controlButton}
            />
            <Button
              title="Reset"
              onPress={onReset}
              variant="secondary"
              color={accentColor}
              style={styles.controlButton}
            />
          </View>
        </>
      ) : (
        <Text style={styles.noTimerText}>No timer for this step</Text>
      )}
    </View>
  );
}

export const CookingTimerDisplay = memo(CookingTimerDisplayComponent);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  methodPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  methodPillText: {
    ...typography.label,
    fontWeight: "800",
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  timerDigits: {
    ...typography.h1,
    fontSize: 56,
    lineHeight: 64,
    fontWeight: "700",
    fontFamily: "ui-rounded",
    letterSpacing: -1,
    color: colors.textPrimary,
  },
  progressBarTrack: {
    width: "80%",
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  controls: {
    flexDirection: "row",
    gap: spacing.sm,
    width: "100%",
    paddingHorizontal: spacing.lg,
  },
  controlButton: {
    flex: 1,
  },
  noTimerText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
});
