import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { CookingMethodAnimation } from "@/components/cook/method-animations/cooking-method-animation";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Doc } from "@/convex/_generated/dataModel";
import {
  formatCookingMethodLabel,
  type CookingMethod,
} from "@/lib/utils/infer-cooking-method";
import { formatSeconds } from "@/lib/utils/format-time";

type StepControlMode = "tap" | "voice-ui" | "wave-ui";
type RecipeStep = Doc<"recipes">["steps"][number];

interface CookingStepPanelProps {
  steps: RecipeStep[];
  methods: CookingMethod[];
  activeStepIndex: number;
  accentColor: string;
  onStepChange: (index: number) => void;
  showNavigation?: boolean;
  variant?: "full" | "minimal";
}

function VoiceCommandIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 15a4 4 0 0 0 4-4V7a4 4 0 1 0-8 0v4a4 4 0 0 0 4 4z"
        fill="#7A5AF8"
      />
      <Path
        d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"
        stroke="#7A5AF8"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function WaveGestureIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M13 3v8m3-6v6m3-4v4M8 10c0-2 1-3 3-3h2a3 3 0 0 1 3 3v4a5 5 0 0 1-10 0v-2"
        stroke="#1397D8"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TimerBadgeIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2M9 2h6"
        stroke="#DDA800"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ControlModeTab({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  icon: ReactNode;
}) {
  return (
    <Pressable
      style={[
        styles.modeTab,
        active && styles.modeTabActive,
        active && { borderColor: colors.primary },
      ]}
      onPress={onPress}
    >
      {icon}
      <Text style={[styles.modeTabText, active && styles.modeTabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function CommandButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      style={[styles.commandButton, disabled && styles.commandButtonDisabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[styles.commandButtonText, disabled && styles.commandButtonTextDisabled]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function CookingStepPanel({
  steps,
  methods,
  activeStepIndex,
  accentColor,
  onStepChange,
  showNavigation = true,
  variant = "full",
}: CookingStepPanelProps) {
  const [controlMode, setControlMode] = useState<StepControlMode>("tap");
  const isMinimal = variant === "minimal";

  const currentStep = steps[activeStepIndex];
  const currentMethod = methods[activeStepIndex] ?? "generic";
  const totalSteps = steps.length;
  const stepDuration = currentStep.durationSeconds ?? null;

  const [timerRemaining, setTimerRemaining] = useState<number | null>(stepDuration);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    setTimerRemaining(stepDuration);
    setTimerRunning(false);
  }, [activeStepIndex, stepDuration]);

  useEffect(() => {
    if (!timerRunning || timerRemaining === null || timerRemaining <= 0) {
      return;
    }

    const timeout = setTimeout(() => {
      setTimerRemaining((previous) => {
        if (previous === null) {
          return null;
        }
        return Math.max(previous - 1, 0);
      });
    }, 1000);

    return () => clearTimeout(timeout);
  }, [timerRunning, timerRemaining]);

  useEffect(() => {
    if (timerRemaining !== 0) {
      return;
    }

    setTimerRunning(false);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [timerRemaining]);

  const timerProgress = useMemo(() => {
    if (!stepDuration || timerRemaining === null) {
      return 0;
    }
    return timerRemaining / stepDuration;
  }, [stepDuration, timerRemaining]);

  const timerTone =
    timerProgress <= 0.2
      ? colors.error
      : timerProgress <= 0.5
        ? colors.goldDark
        : colors.secondary;

  const canGoPrev = activeStepIndex > 0;
  const canGoNext = activeStepIndex < totalSteps - 1;

  function goPreviousStep() {
    if (!canGoPrev) {
      return;
    }
    onStepChange(activeStepIndex - 1);
  }

  function goNextStep() {
    if (!canGoNext) {
      return;
    }
    onStepChange(activeStepIndex + 1);
  }

  function restartStep() {
    if (stepDuration === null) {
      return;
    }
    setTimerRemaining(stepDuration);
    setTimerRunning(false);
  }

  function toggleTimer() {
    if (stepDuration === null) {
      return;
    }

    if (timerRemaining === null || timerRemaining <= 0) {
      setTimerRemaining(stepDuration);
      setTimerRunning(true);
      return;
    }

    setTimerRunning((running) => !running);
  }

  return (
    <View style={styles.panel}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>
          Step {activeStepIndex + 1} of {totalSteps}
        </Text>
        <View style={[styles.methodBadge, { borderColor: `${accentColor}70` }]}>
          <Text style={[styles.methodBadgeText, { color: accentColor }]}>
            {formatCookingMethodLabel(currentMethod)}
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        {steps.map((_, index) => (
          <View
            key={`progress-${index}`}
            style={[
              styles.progressSegment,
              index === activeStepIndex && { backgroundColor: accentColor },
              index !== activeStepIndex && index < activeStepIndex && styles.progressSegmentDone,
            ]}
          />
        ))}
      </View>

      {!isMinimal ? (
        <Animated.View
          key={`method-${currentMethod}-${activeStepIndex}`}
          entering={FadeIn.duration(220)}
          exiting={FadeOut.duration(150)}
          style={styles.animationContainer}
        >
          <CookingMethodAnimation method={currentMethod} accentColor={accentColor} size={228} />
        </Animated.View>
      ) : null}

      <Text style={styles.instruction}>{currentStep.instruction}</Text>

      {!isMinimal ? (
        <>
          <View style={styles.modesRow}>
            <ControlModeTab
              label="Tap"
              active={controlMode === "tap"}
              onPress={() => setControlMode("tap")}
              icon={<TimerBadgeIcon />}
            />
            <ControlModeTab
              label="Voice"
              active={controlMode === "voice-ui"}
              onPress={() => setControlMode("voice-ui")}
              icon={<VoiceCommandIcon />}
            />
            <ControlModeTab
              label="Wave"
              active={controlMode === "wave-ui"}
              onPress={() => setControlMode("wave-ui")}
              icon={<WaveGestureIcon />}
            />
          </View>

          {controlMode === "tap" ? (
            <Text style={styles.modeHint}>
              Tap controls are active. Voice and wave are available as command UI.
            </Text>
          ) : null}

          {controlMode === "voice-ui" ? (
            <View style={styles.commandRow}>
              <CommandButton label='Say "Previous"' onPress={goPreviousStep} disabled={!canGoPrev} />
              <CommandButton label='Say "Repeat"' onPress={restartStep} disabled={stepDuration === null} />
              <CommandButton label='Say "Next"' onPress={goNextStep} disabled={!canGoNext} />
            </View>
          ) : null}

          {controlMode === "wave-ui" ? (
            <View style={styles.commandRow}>
              <CommandButton label="Wave Left" onPress={goPreviousStep} disabled={!canGoPrev} />
              <CommandButton label="Reset Timer" onPress={restartStep} disabled={stepDuration === null} />
              <CommandButton label="Wave Right" onPress={goNextStep} disabled={!canGoNext} />
            </View>
          ) : null}
        </>
      ) : null}

      {stepDuration !== null && (
        <View style={styles.timerCard}>
          <View style={styles.timerHeader}>
            <View style={styles.timerTitleWrap}>
              <TimerBadgeIcon />
              <Text style={styles.timerTitle}>Smart Timer</Text>
            </View>
            <Text style={[styles.timerValue, { color: timerTone }]}>
              {formatSeconds(timerRemaining ?? stepDuration)}
            </Text>
          </View>
          <View style={styles.timerTrack}>
            <View style={[styles.timerFill, { width: `${Math.max(timerProgress * 100, 0)}%`, backgroundColor: timerTone }]} />
          </View>
          <View style={styles.timerActions}>
            <CommandButton
              label={timerRunning ? "Pause" : "Start"}
              onPress={toggleTimer}
            />
            <CommandButton label="Reset" onPress={restartStep} />
          </View>
        </View>
      )}

      {showNavigation ? (
        <View style={styles.navigationRow}>
          <CommandButton label="Previous Step" onPress={goPreviousStep} disabled={!canGoPrev} />
          <CommandButton label="Next Step" onPress={goNextStep} disabled={!canGoNext} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: "#FCFCFD",
    borderWidth: 1.2,
    borderColor: "#ECEFF4",
    borderRadius: 24,
    padding: spacing.lg,
    gap: spacing.md,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  progressText: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    fontSize: 15,
  },
  methodBadge: {
    borderWidth: 1.2,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: "white",
  },
  methodBadgeText: {
    ...typography.label,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  progressTrack: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  progressSegment: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#E2E8F0",
  },
  progressSegmentDone: {
    backgroundColor: "#AFC3DF",
  },
  animationContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: spacing.xs,
  },
  instruction: {
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 22,
  },
  modesRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  modeTab: {
    flex: 1,
    borderWidth: 1.2,
    borderColor: "#D9E0EA",
    backgroundColor: "white",
    borderRadius: 14,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  modeTabActive: {
    backgroundColor: "#FFF7EB",
  },
  modeTabText: {
    ...typography.label,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  modeTabTextActive: {
    color: colors.textPrimary,
  },
  modeHint: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  commandRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  commandButton: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: "#DCE3EC",
    backgroundColor: "white",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  commandButtonDisabled: {
    backgroundColor: "#F6F7FA",
    borderColor: "#E8EBF1",
  },
  commandButtonText: {
    ...typography.label,
    color: colors.textPrimary,
    fontWeight: "700",
    textAlign: "center",
  },
  commandButtonTextDisabled: {
    color: "#A5ADBA",
  },
  timerCard: {
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: "#E3E8F1",
    backgroundColor: "white",
    padding: spacing.md,
    gap: spacing.sm,
  },
  timerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timerTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  timerTitle: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    fontSize: 14,
  },
  timerValue: {
    ...typography.bodyBold,
    fontSize: 16,
  },
  timerTrack: {
    width: "100%",
    height: 8,
    borderRadius: 999,
    backgroundColor: "#E7EDF5",
    overflow: "hidden",
  },
  timerFill: {
    height: "100%",
    borderRadius: 999,
  },
  timerActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  navigationRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
});
