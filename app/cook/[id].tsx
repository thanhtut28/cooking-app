import { useMutation, useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CookingHeader } from "@/components/cook/cooking-header";
import { CookingActiveSession } from "@/components/cook/full-mode/cooking-active-session";
import type { StepChecklistItemState } from "@/components/cook/step-checklist";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  buildStepEnhancement,
  buildStepEnhancements,
  getLevelTitle,
  type SkillWeights,
  type StepType,
} from "@/lib/gamification/progression";
import { useCookingCompletion } from "@/lib/hooks/use-cooking-completion";
import { useCookingStepSwipe } from "@/lib/hooks/use-cooking-step-swipe";
import { useCookingTimer } from "@/lib/hooks/use-cooking-timer";
import { resolveMascotImageSource } from "@/lib/mascot/catalog";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import { getRecipeFromSnapshot } from "@/lib/offline/snapshot-selectors";
import { formatCookingMethodLabel, inferCookingMethod } from "@/lib/utils/infer-cooking-method";
import { getEffectiveServings, getScaledQuantityUnitLabel } from "@/lib/utils/servings-scale";

interface StepInteractionResult {
  accepted: boolean;
  xpDelta: number;
  totalXp: number;
  level: number;
  levelTitle: string;
  leveledUp: boolean;
  skillXpDelta: SkillWeights;
  skillLevels: SkillWeights;
  skillLevelUps: string[];
  flavorDelta: number;
  textureDelta: number;
  guardApplied?: string;
  localDate: string;
  timezone: string;
}

interface StepRewardSnapshot {
  xp: number;
  flavor: number;
  texture: number;
  skillXp: SkillWeights;
  levelUpLabel?: string;
}

interface StepTransitionState {
  variant: "reward" | "minimal";
  headline: string;
  flavorDelta: number;
  textureDelta: number;
  skillLabel?: string | null;
  dishProgress: number;
  levelUpLabel?: string;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function toSkillLabel(skill: keyof SkillWeights): string {
  if (skill === "knife") return "Knife";
  if (skill === "heat") return "Heat";
  return "Flavor";
}

function getTopSkillDelta(skillXpDelta: SkillWeights): { skill: keyof SkillWeights; xp: number } {
  let topSkill: keyof SkillWeights = "knife";
  let topXp = skillXpDelta.knife;

  if (skillXpDelta.heat > topXp) {
    topSkill = "heat";
    topXp = skillXpDelta.heat;
  }
  if (skillXpDelta.flavor > topXp) {
    topSkill = "flavor";
    topXp = skillXpDelta.flavor;
  }

  return { skill: topSkill, xp: topXp };
}

function toSkillFeedback(skillXpDelta: SkillWeights): string | null {
  const top = getTopSkillDelta(skillXpDelta);
  if (top.xp <= 0) {
    return null;
  }
  return `+${top.xp} ${toSkillLabel(top.skill)} XP`;
}

function toTransitionSkillLabel(skillXpDelta: SkillWeights): string | null {
  const top = getTopSkillDelta(skillXpDelta);
  if (top.xp <= 0) {
    return null;
  }
  return `+${toSkillLabel(top.skill)} Skill XP`;
}

function toChecklistZeroXpNote(guardApplied?: string): string | undefined {
  if (guardApplied === "daily_cap_reached") {
    return "Daily XP cap reached";
  }
  if (guardApplied === "repeat_recipe_multiplier") {
    return "Repeat run, reduced XP";
  }
  return undefined;
}

function buildStepHeadline(stepType: StepType, instruction: string, methodLabel: string): string {
  if (/\b(chop|dice|mince|slice|julienne)\b/i.test(instruction)) {
    return "Chopping complete.";
  }
  if (/\b(prepare|prep|peel|wash)\b/i.test(instruction)) {
    return "Vegetables prepared.";
  }
  if (stepType === "timer") {
    return `${methodLabel} complete.`;
  }
  return "Step complete.";
}

function createClientEventId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function FullCookingModeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { enqueueOperation, isOnline, snapshot } = useOfflineSync();
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = typeof id === "string" ? (id as Id<"recipes">) : null;

  const recordStepInteraction = useMutation(
    api.gamification.recordStepInteraction.recordStepInteraction,
  );

  const remoteRecipe = useQuery(
    api.recipes.getRecipe.getRecipe,
    recipeId && isOnline ? { recipeId } : "skip",
  );

  const recipe = useMemo(() => {
    if (remoteRecipe !== undefined) {
      return remoteRecipe;
    }

    if (!recipeId) {
      return null;
    }

    return getRecipeFromSnapshot(snapshot, recipeId);
  }, [recipeId, remoteRecipe, snapshot]);

  const activeMascot = useQuery(
    api.mascots.getCurrentMascot.getCurrentMascot,
    isOnline ? {} : "skip",
  );

  const remoteStepEnhancements = useQuery(
    api.cooking.getStepEnhancements.getStepEnhancements,
    recipeId && isOnline ? { recipeId } : "skip",
  );

  const mascotSource = useMemo(
    () => (activeMascot?.isDefault ? null : resolveMascotImageSource(activeMascot?.animal)),
    [activeMascot?.animal, activeMascot?.isDefault],
  );

  const recipeSteps = useMemo(() => recipe?.steps ?? [], [recipe?.steps]);
  const narrativeStepHints = useMemo(
    () => recipe?.narrativeContent?.stepNarratives ?? [],
    [recipe?.narrativeContent?.stepNarratives],
  );
  const narrativeStepHintMap = useMemo(
    () => new Map(narrativeStepHints.map((hint) => [hint.stepIndex, hint])),
    [narrativeStepHints],
  );

  const fallbackStepEnhancements = useMemo(
    () => buildStepEnhancements(recipeSteps, narrativeStepHints),
    [narrativeStepHints, recipeSteps],
  );

  const stepEnhancements = useMemo(
    () => remoteStepEnhancements ?? fallbackStepEnhancements,
    [fallbackStepEnhancements, remoteStepEnhancements],
  );

  const {
    activeStepIndex,
    canGoNext,
    currentMethod,
    currentMethodLabel,
    currentStepTiming,
    finishCooking,
    goNext,
    goPrevious,
    isHydrated,
    isLastStep,
    resetTimer,
    stepCount,
    timerRemaining,
    timerRunning,
    toggleTimer,
  } = useCookingTimer(recipeId, recipeSteps);

  const currentEnhancement =
    stepEnhancements[activeStepIndex] ??
    buildStepEnhancement(
      {
        instruction: recipeSteps[activeStepIndex]?.instruction ?? "",
        durationSeconds: recipeSteps[activeStepIndex]?.durationSeconds,
      },
      activeStepIndex,
      narrativeStepHintMap.get(activeStepIndex),
    );

  const currentStepType: StepType = currentEnhancement.stepType;
  const currentNarrativeStepHint = narrativeStepHintMap.get(activeStepIndex);

  const [waveDetectionEnabled, setWaveDetectionEnabled] = useState(false);
  const [isIngredientsSheetOpen, setIsIngredientsSheetOpen] = useState(false);
  const [checklistStateByStep, setChecklistStateByStep] = useState<
    Record<number, StepChecklistItemState[]>
  >({});
  const [latestChecklistReward, setLatestChecklistReward] = useState<{
    stepIndex: number;
    itemId: string;
    xp: number;
    token: number;
    note?: string;
  } | null>(null);
  const [skillXpFeedback, setSkillXpFeedback] = useState<string | null>(null);
  const [mascotReactionToken, setMascotReactionToken] = useState(0);
  const [flavorProgress, setFlavorProgress] = useState(0);
  const [textureProgress, setTextureProgress] = useState(0);
  const [sessionStepXpEarned, setSessionStepXpEarned] = useState(0);
  const [stepRewards, setStepRewards] = useState<Record<number, StepRewardSnapshot>>({});
  const [stepTransition, setStepTransition] = useState<StepTransitionState | null>(null);
  const [stepTransitionCountdown, setStepTransitionCountdown] = useState(0);

  const transitionActionRef = useRef<(() => void) | null>(null);
  const previousStepIndexRef = useRef(0);
  const timerAwardedStepsRef = useRef<Set<number>>(new Set());
  const skippedTimerStepsRef = useRef<Set<number>>(new Set());
  const cookSessionIdRef = useRef<string>(createClientEventId("cook-session"));

  useEffect(() => {
    cookSessionIdRef.current = createClientEventId(`cook-${String(recipeId ?? "unknown")}`);
    previousStepIndexRef.current = 0;
    timerAwardedStepsRef.current = new Set();
    skippedTimerStepsRef.current = new Set();
    setChecklistStateByStep({});
    setLatestChecklistReward(null);
    setSkillXpFeedback(null);
    setMascotReactionToken(0);
    setFlavorProgress(0);
    setTextureProgress(0);
    setSessionStepXpEarned(0);
    setStepRewards({});
    setStepTransition(null);
    setStepTransitionCountdown(0);
  }, [recipeId]);

  useEffect(() => {
    if (!latestChecklistReward) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setLatestChecklistReward((current) =>
        current?.token === latestChecklistReward.token ? null : current,
      );
    }, 950);

    return () => clearTimeout(timeoutId);
  }, [latestChecklistReward]);

  useEffect(() => {
    if (stepEnhancements.length === 0) {
      return;
    }

    setChecklistStateByStep((currentState) => {
      const nextState = { ...currentState };
      let changed = false;

      stepEnhancements.forEach((enhancement, stepIndex) => {
        if (enhancement.stepType !== "checklist") {
          return;
        }

        const existing = nextState[stepIndex];
        if (!existing) {
          nextState[stepIndex] = enhancement.checklistItems.map((item) => ({
            id: item.id,
            text: item.text,
            done: false,
          }));
          changed = true;
          return;
        }

        const existingById = new Map(existing.map((item) => [item.id, item]));
        const enhancementItemIds = new Set(
          enhancement.checklistItems.map((item) => item.id),
        );
        const merged = enhancement.checklistItems.map((item) => ({
          id: item.id,
          text: existingById.get(item.id)?.text ?? item.text,
          done: existingById.get(item.id)?.done ?? false,
        }));
        const customItems = existing.filter((item) => !enhancementItemIds.has(item.id));
        const nextItems = [...merged, ...customItems];

        const fingerprintBefore = JSON.stringify(existing);
        const fingerprintAfter = JSON.stringify(nextItems);
        if (fingerprintBefore !== fingerprintAfter) {
          nextState[stepIndex] = nextItems;
          changed = true;
        }
      });

      return changed ? nextState : currentState;
    });
  }, [stepEnhancements]);

  const currentChecklistItems = useMemo(() => {
    if (currentStepType !== "checklist") {
      return [];
    }
    return checklistStateByStep[activeStepIndex] ?? [];
  }, [activeStepIndex, checklistStateByStep, currentStepType]);

  const isChecklistStepComplete = useMemo(
    () =>
      currentStepType === "checklist" &&
      currentChecklistItems.length > 0 &&
      currentChecklistItems.every((item) => item.done),
    [currentChecklistItems, currentStepType],
  );

  const isTimerStepReady =
    currentStepType !== "timer" ||
    (timerRemaining !== null && timerRemaining <= 0 && !timerRunning);

  const isChecklistStepSkipped = currentStepType === "checklist" && !isChecklistStepComplete;
  const isTimerStepSkipped = currentStepType === "timer" && !isTimerStepReady;
  const canAdvanceStep = canGoNext;

  const toggleIngredientsSheet = useCallback(() => {
    setIsIngredientsSheetOpen((prev) => !prev);
  }, []);

  const closeIngredientsSheet = useCallback(() => {
    setIsIngredientsSheetOpen(false);
  }, []);

  const toggleWaveDetection = useCallback(() => {
    setWaveDetectionEnabled((prev) => !prev);
  }, []);

  const disableWaveDetection = useCallback(() => {
    setWaveDetectionEnabled(false);
  }, []);

  const queueRecipeCompletedOffline = useCallback(
    async (input: { clientEventId: string; occurredAt: number; timezone?: string }) => {
      if (!recipeId) {
        return;
      }

      await enqueueOperation({
        type: "recordRecipeCompleted",
        dedupeKey: `recordRecipeCompleted:${input.clientEventId}`,
        payload: {
          recipeId: String(recipeId),
          clientEventId: input.clientEventId,
          timezone: input.timezone,
          occurredAt: input.occurredAt,
        },
      });
    },
    [enqueueOperation, recipeId],
  );

  const queueStepInteractionOffline = useCallback(
    async (input: {
      clientEventId: string;
      stepIndex: number;
      interactionType: "checklist_complete" | "timer_complete";
      checklistItemId?: string;
      occurredAt: number;
      timezone?: string;
    }) => {
      if (!recipeId) {
        return;
      }

      await enqueueOperation({
        type: "recordStepInteraction",
        dedupeKey: `recordStepInteraction:${input.clientEventId}`,
        payload: {
          recipeId: String(recipeId),
          clientSessionId: cookSessionIdRef.current,
          stepIndex: input.stepIndex,
          interactionType: input.interactionType,
          checklistItemId: input.checklistItemId,
          occurredAt: input.occurredAt,
          timezone: input.timezone,
          clientEventId: input.clientEventId,
        },
      });
    },
    [enqueueOperation, recipeId],
  );

  const submitStepInteraction = useCallback(
    async (input: {
      stepIndex: number;
      interactionType: "checklist_complete" | "timer_complete";
      checklistItemId?: string;
      clientEventId: string;
    }): Promise<StepInteractionResult | null> => {
      if (!recipeId) {
        return null;
      }

      const occurredAt = Date.now();
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const payload = {
        recipeId,
        clientSessionId: cookSessionIdRef.current,
        stepIndex: input.stepIndex,
        interactionType: input.interactionType,
        checklistItemId: input.checklistItemId,
        occurredAt,
        timezone,
        clientEventId: input.clientEventId,
      };

      if (!isOnline) {
        await queueStepInteractionOffline({
          ...input,
          occurredAt,
          timezone,
        });
        return null;
      }

      try {
        return await recordStepInteraction(payload);
      } catch {
        await queueStepInteractionOffline({
          ...input,
          occurredAt,
          timezone,
        });
        return null;
      }
    },
    [isOnline, queueStepInteractionOffline, recipeId, recordStepInteraction],
  );

  const { completionBonusXpEarned, showCelebration, triggerCompletionFlow } = useCookingCompletion({
    recipeId,
    isOnline,
    queueRecipeCompletedOffline,
  });

  const handleStepTransitionContinue = useCallback(() => {
    const action = transitionActionRef.current;
    transitionActionRef.current = null;
    setStepTransition(null);
    setStepTransitionCountdown(0);
    if (action) {
      action();
    }
  }, []);

  useEffect(() => {
    if (!stepTransition) {
      return;
    }

    setStepTransitionCountdown(5);
    const intervalId = setInterval(() => {
      setStepTransitionCountdown((current) => {
        if (current <= 1) {
          clearInterval(intervalId);
          handleStepTransitionContinue();
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [handleStepTransitionContinue, stepTransition]);

  const openStepTransition = useCallback(
    (transition: StepTransitionState, onContinue?: () => void) => {
      transitionActionRef.current = onContinue ?? null;
      setStepTransition(transition);
    },
    [],
  );

  const applyStepInteractionResult = useCallback((stepIndex: number, result: StepInteractionResult) => {
    setSkillXpFeedback(toSkillFeedback(result.skillXpDelta));

    if (result.flavorDelta > 0) {
      setFlavorProgress((current) => clamp01(current + result.flavorDelta / 100));
    }
    if (result.textureDelta > 0) {
      setTextureProgress((current) => clamp01(current + result.textureDelta / 100));
    }
    if (result.xpDelta > 0) {
      setSessionStepXpEarned((current) => current + result.xpDelta);
    }

    setStepRewards((current) => {
      const previous =
        current[stepIndex] ??
        ({
          xp: 0,
          flavor: 0,
          texture: 0,
          skillXp: { knife: 0, heat: 0, flavor: 0 },
        } as StepRewardSnapshot);

      const next: StepRewardSnapshot = {
        xp: previous.xp + result.xpDelta,
        flavor: previous.flavor + result.flavorDelta,
        texture: previous.texture + result.textureDelta,
        skillXp: {
          knife: previous.skillXp.knife + result.skillXpDelta.knife,
          heat: previous.skillXp.heat + result.skillXpDelta.heat,
          flavor: previous.skillXp.flavor + result.skillXpDelta.flavor,
        },
        levelUpLabel: previous.levelUpLabel,
      };

      if (result.leveledUp) {
        next.levelUpLabel = `${getLevelTitle(Math.max(1, result.level - 1))} → ${result.levelTitle}`;
      }

      return {
        ...current,
        [stepIndex]: next,
      };
    });
  }, []);

  const buildTransitionForStep = useCallback(
    (
      stepIndex: number,
      methodLabel: string,
      stepType: StepType,
      instruction: string,
    ): StepTransitionState => {
      const reward = stepRewards[stepIndex];
      const enhancement = stepEnhancements[stepIndex] ?? currentEnhancement;

      return {
        variant: "reward",
        headline: buildStepHeadline(stepType, instruction, methodLabel),
        flavorDelta: reward?.flavor ?? Math.max(1, enhancement.flavorWeight),
        textureDelta: reward?.texture ?? Math.max(1, enhancement.textureWeight),
        skillLabel: toTransitionSkillLabel(
          reward?.skillXp ?? { knife: 0, heat: 0, flavor: 0 },
        ),
        dishProgress: clamp01((stepIndex + 1) / Math.max(1, stepCount)),
        levelUpLabel: reward?.levelUpLabel,
      };
    },
    [currentEnhancement, stepCount, stepEnhancements, stepRewards],
  );

  const buildSkippedStepTransition = useCallback(
    (
      stepIndex: number,
      methodLabel: string,
      stepType: StepType,
    ): StepTransitionState => {
      const headline = stepType === "timer" ? `${methodLabel} skipped.` : "Step skipped.";

      return {
        variant: "minimal",
        headline,
        flavorDelta: 0,
        textureDelta: 0,
        dishProgress: clamp01((stepIndex + 1) / Math.max(1, stepCount)),
      };
    },
    [stepCount],
  );

  const handleAdvanceToNextStep = useCallback(() => {
    if (!canAdvanceStep) {
      return;
    }

    const currentInstruction = recipeSteps[activeStepIndex]?.instruction ?? "";

    if (currentStepType === "timer") {
      if (isTimerStepSkipped) {
        skippedTimerStepsRef.current.add(activeStepIndex);
        const transition = buildSkippedStepTransition(
          activeStepIndex,
          currentMethodLabel,
          currentStepType,
        );
        openStepTransition(transition, goNext);
        return;
      }

      goNext();
      return;
    }

    const shouldUseCompactTransition = currentStepType === "checklist" && isChecklistStepSkipped;
    const transition = shouldUseCompactTransition
      ? buildSkippedStepTransition(activeStepIndex, currentMethodLabel, currentStepType)
      : buildTransitionForStep(
          activeStepIndex,
          currentMethodLabel,
          currentStepType,
          currentInstruction,
        );

    openStepTransition(transition, goNext);
  }, [
    activeStepIndex,
    buildSkippedStepTransition,
    buildTransitionForStep,
    canAdvanceStep,
    currentMethodLabel,
    currentStepType,
    goNext,
    isChecklistStepSkipped,
    isTimerStepSkipped,
    openStepTransition,
    recipeSteps,
  ]);

  const { contentSwipeGesture, swipeOffsetX, triggerNavigationHaptic } = useCookingStepSwipe({
    isFirstStep: activeStepIndex === 0,
    isLastStep,
    canGoNext: canAdvanceStep,
    onGoNext: handleAdvanceToNextStep,
    onGoPrevious: goPrevious,
  });

  const handleWaveDetected = useCallback(() => {
    if (!canAdvanceStep) {
      return;
    }

    handleAdvanceToNextStep();
  }, [
    canAdvanceStep,
    handleAdvanceToNextStep,
  ]);

  const handleNarratorNext = useCallback(() => {
    if (!canAdvanceStep) {
      return;
    }

    triggerNavigationHaptic();

    handleAdvanceToNextStep();
  }, [
    canAdvanceStep,
    handleAdvanceToNextStep,
    triggerNavigationHaptic,
  ]);

  const handleChecklistItemToggle = useCallback(
    (itemId: string) => {
      let shouldSubmit = false;

      setChecklistStateByStep((current) => {
        const rows = current[activeStepIndex] ?? [];
        const target = rows.find((row) => row.id === itemId);
        if (!target) {
          return current;
        }

        const updatedRows = rows.map((row) =>
          row.id === itemId ? { ...row, done: !row.done } : row,
        );
        shouldSubmit = !target.done;
        return {
          ...current,
          [activeStepIndex]: updatedRows,
        };
      });

      if (!shouldSubmit) {
        return;
      }

      if (Platform.OS !== "web") {
        void Haptics.selectionAsync();
      }
      setMascotReactionToken((current) => current + 1);

      const clientEventId = createClientEventId(
        `check-${String(recipeId)}-${activeStepIndex}-${itemId}`,
      );

      void submitStepInteraction({
        stepIndex: activeStepIndex,
        interactionType: "checklist_complete",
        checklistItemId: itemId,
        clientEventId,
      }).then((result) => {
        if (!result) {
          return;
        }

        if (!result.accepted) {
          return;
        }

        applyStepInteractionResult(activeStepIndex, result);
        setLatestChecklistReward({
          stepIndex: activeStepIndex,
          itemId,
          xp: result.xpDelta,
          token: Date.now(),
          note: result.xpDelta === 0 ? toChecklistZeroXpNote(result.guardApplied) : undefined,
        });
      });
    },
    [activeStepIndex, applyStepInteractionResult, recipeId, submitStepInteraction],
  );

  const handleChecklistItemEdit = useCallback(
    (itemId: string, nextText: string) => {
      setChecklistStateByStep((current) => {
        const rows = current[activeStepIndex] ?? [];
        const updatedRows = rows.map((row) =>
          row.id === itemId ? { ...row, text: nextText } : row,
        );

        return {
          ...current,
          [activeStepIndex]: updatedRows,
        };
      });
    },
    [activeStepIndex],
  );

  const handleChecklistItemDelete = useCallback(
    (itemId: string) => {
      setChecklistStateByStep((current) => {
        const rows = current[activeStepIndex] ?? [];
        const updatedRows = rows.filter((row) => row.id !== itemId);
        if (updatedRows.length === rows.length) {
          return current;
        }

        return {
          ...current,
          [activeStepIndex]: updatedRows,
        };
      });

      setLatestChecklistReward((current) => {
        if (!current) {
          return current;
        }
        return current.stepIndex === activeStepIndex && current.itemId === itemId ? null : current;
      });
    },
    [activeStepIndex],
  );

  const handleChecklistItemAdd = useCallback(
    (text: string) => {
      const normalized = text.trim().replace(/\s+/g, " ");
      if (normalized.length < 2) {
        return;
      }

      setChecklistStateByStep((current) => {
        const rows = current[activeStepIndex] ?? [];
        const newItem: StepChecklistItemState = {
          id: createClientEventId(`custom-check-${activeStepIndex}`),
          text: normalized,
          done: false,
        };
        return {
          ...current,
          [activeStepIndex]: [...rows, newItem],
        };
      });
    },
    [activeStepIndex],
  );

  useEffect(() => {
    const previousStepIndex = previousStepIndexRef.current;
    if (activeStepIndex === previousStepIndex) {
      return;
    }

    previousStepIndexRef.current = activeStepIndex;

    if (activeStepIndex <= previousStepIndex) {
      return;
    }

    const completedStepIndex = previousStepIndex;
    const completedEnhancement = stepEnhancements[completedStepIndex];

    if (!completedEnhancement || completedEnhancement.stepType !== "timer") {
      return;
    }

    if (skippedTimerStepsRef.current.has(completedStepIndex)) {
      skippedTimerStepsRef.current.delete(completedStepIndex);
      return;
    }

    if (timerAwardedStepsRef.current.has(completedStepIndex)) {
      return;
    }

    timerAwardedStepsRef.current.add(completedStepIndex);

    const clientEventId = createClientEventId(
      `timer-${String(recipeId)}-${completedStepIndex}`,
    );

    void submitStepInteraction({
      stepIndex: completedStepIndex,
      interactionType: "timer_complete",
      clientEventId,
    }).then((result) => {
      if (!result) {
        return;
      }

      if (!result.accepted) {
        return;
      }

      applyStepInteractionResult(completedStepIndex, result);

      const completedInstruction = recipeSteps[completedStepIndex]?.instruction ?? "";
      const completedMethodLabel = formatCookingMethodLabel(
        inferCookingMethod(completedInstruction).method,
      );
      const transition = buildTransitionForStep(
        completedStepIndex,
        completedMethodLabel,
        "timer",
        completedInstruction,
      );
      openStepTransition(transition);
    });
  }, [
    activeStepIndex,
    applyStepInteractionResult,
    buildTransitionForStep,
    openStepTransition,
    recipeId,
    recipeSteps,
    skippedTimerStepsRef,
    stepEnhancements,
    submitStepInteraction,
  ]);

  const handleNarratorFinish = useCallback(() => {
    void triggerCompletionFlow();
  }, [triggerCompletionFlow]);

  const isLastStepDone =
    isHydrated && isLastStep && timerRemaining !== null && timerRemaining <= 0 && !timerRunning;

  useEffect(() => {
    if (!isLastStepDone) {
      return;
    }

    const finalizeStep = async () => {
      if (currentStepType === "timer" && !timerAwardedStepsRef.current.has(activeStepIndex)) {
        timerAwardedStepsRef.current.add(activeStepIndex);

        const clientEventId = createClientEventId(
          `timer-${String(recipeId)}-${activeStepIndex}-final`,
        );
        const result = await submitStepInteraction({
          stepIndex: activeStepIndex,
          interactionType: "timer_complete",
          clientEventId,
        });
        if (result?.accepted) {
          applyStepInteractionResult(activeStepIndex, result);
        }
      }

      await triggerCompletionFlow();
    };

    void finalizeStep();
  }, [
    activeStepIndex,
    applyStepInteractionResult,
    currentStepType,
    isLastStepDone,
    recipeId,
    submitStepInteraction,
    triggerCompletionFlow,
  ]);

  const handleCelebrationDone = useCallback(() => {
    finishCooking();
    router.back();
  }, [finishCooking, router]);

  const handleClose = useCallback(() => {
    finishCooking();
    router.back();
  }, [finishCooking, router]);

  const effectiveServings = useMemo(() => {
    if (!recipe) {
      return 1;
    }
    return getEffectiveServings(recipe.servings, recipe.preferredServings);
  }, [recipe]);

  const servingsLabel = useMemo(() => `Serves ${effectiveServings}`, [effectiveServings]);

  const scaledIngredientLabels = useMemo(() => {
    if (!recipe) {
      return [];
    }

    return recipe.ingredients.map((ingredient) =>
      getScaledQuantityUnitLabel(
        ingredient.quantity,
        ingredient.unit,
        recipe.servings,
        effectiveServings,
      ),
    );
  }, [effectiveServings, recipe]);

  if (!recipeId) {
    return (
      <View style={[styles.centerState, { paddingTop: insets.top }]}> 
        <Text style={styles.errorText}>Invalid recipe id</Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          variant="secondary"
          color={colors.coral}
        />
      </View>
    );
  }

  const isRecipeLoading = isOnline && remoteRecipe === undefined && recipe === null;
  if (isRecipeLoading) {
    return (
      <View style={[styles.centerState, { paddingTop: insets.top }]}> 
        <LoadingSpinner messages={["Loading cooking mode..."]} />
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={[styles.centerState, { paddingTop: insets.top }]}> 
        <Text style={styles.errorText}>
          {isOnline
            ? "Recipe not found"
            : "Recipe not available offline yet. Connect to sync it first."}
        </Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          variant="secondary"
          color={colors.coral}
        />
      </View>
    );
  }

  const accentColor = colors.primary;
  const baseInstruction =
    currentNarrativeStepHint?.assistantInstruction?.trim() ??
    recipeSteps[activeStepIndex]?.instruction ??
    "";
  const currentMascotLine = currentNarrativeStepHint?.mascotLine?.trim();
  const currentInstruction =
    currentMascotLine && currentMascotLine.length > 0
      ? `${baseInstruction}\n\n${currentMascotLine}`
      : baseInstruction;
  const currentSkillTip = currentNarrativeStepHint?.skillTip ?? currentEnhancement.skillTip;

  if (stepCount === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}> 
        <CookingHeader
          recipeTitle={recipe.title}
          servingsLabel={servingsLabel}
          mascotSource={mascotSource}
          activeStepIndex={0}
          totalSteps={0}
          accentColor={accentColor}
          onClose={handleClose}
          waveDetectionEnabled={waveDetectionEnabled}
          onToggleWaveDetection={toggleWaveDetection}
        />
        <View style={styles.emptyState}>
          <Text style={styles.errorText}>No steps available for this recipe.</Text>
        </View>
      </View>
    );
  }

  if (!isHydrated) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}> 
        <View style={styles.syncState}>
          <LoadingSpinner messages={["Syncing timer..."]} />
        </View>
      </View>
    );
  }

  return (
    <CookingActiveSession
      insetsTop={insets.top}
      insetsBottom={insets.bottom}
      recipeTitle={recipe.title}
      servingsLabel={servingsLabel}
      cookTimeMinutes={recipe.cookTimeMinutes}
      mascotSource={mascotSource}
      activeStepIndex={activeStepIndex}
      stepCount={stepCount}
      accentColor={accentColor}
      currentMethod={currentMethod}
      currentMethodLabel={currentMethodLabel}
      currentStepType={currentStepType}
      currentStepTiming={currentStepTiming}
      timerRemaining={timerRemaining}
      currentInstruction={currentInstruction}
      currentChecklistItems={currentChecklistItems}
      latestChecklistReward={
        latestChecklistReward?.stepIndex === activeStepIndex
          ? {
              itemId: latestChecklistReward.itemId,
              xp: latestChecklistReward.xp,
              token: latestChecklistReward.token,
              note: latestChecklistReward.note,
            }
          : null
      }
      flavorProgress={flavorProgress}
      textureProgress={textureProgress}
      skillXpFeedback={skillXpFeedback}
      currentSkillTip={currentSkillTip}
      mascotReactionToken={mascotReactionToken}
      canGoNext={canAdvanceStep}
      isLastStep={isLastStep}
      waveDetectionEnabled={waveDetectionEnabled}
      isIngredientsSheetOpen={isIngredientsSheetOpen}
      showCelebration={showCelebration}
      sessionStepXpEarned={sessionStepXpEarned}
      completionBonusXpEarned={completionBonusXpEarned}
      contentSwipeGesture={contentSwipeGesture}
      swipeOffsetX={swipeOffsetX}
      ingredients={recipe.ingredients}
      ingredientQuantityLabels={scaledIngredientLabels}
      onClose={handleClose}
      onToggleWaveDetection={toggleWaveDetection}
      onWaveDetected={handleWaveDetected}
      onWaveDetectionDenied={disableWaveDetection}
      onToggleTimer={toggleTimer}
      onResetTimer={resetTimer}
      onChecklistItemToggle={handleChecklistItemToggle}
      onChecklistItemEdit={handleChecklistItemEdit}
      onChecklistItemDelete={handleChecklistItemDelete}
      onChecklistItemAdd={handleChecklistItemAdd}
      onNarratorNext={handleNarratorNext}
      onNarratorFinishCooking={handleNarratorFinish}
      onToggleIngredients={toggleIngredientsSheet}
      onCloseIngredients={closeIngredientsSheet}
      onCelebrationDone={handleCelebrationDone}
      stepTransitionVisible={stepTransition !== null}
      stepTransitionHeadline={stepTransition?.headline ?? "Step complete."}
      stepTransitionVariant={stepTransition?.variant}
      stepTransitionFlavorDelta={stepTransition?.flavorDelta ?? 0}
      stepTransitionTextureDelta={stepTransition?.textureDelta ?? 0}
      stepTransitionSkillLabel={stepTransition?.skillLabel}
      stepTransitionDishProgress={stepTransition?.dishProgress ?? 0}
      stepTransitionLevelLabel={stepTransition?.levelUpLabel}
      stepTransitionCountdown={stepTransitionCountdown}
      onStepTransitionContinue={handleStepTransitionContinue}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.lg,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  syncState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  errorText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
