import { useMutation, useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, Platform } from "react-native";

import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import { getActiveCookingTimerFromSnapshot } from "@/lib/offline/snapshot-selectors";
import {
  endCookingLiveActivity,
  isLiveActivityAvailable,
  startCookingLiveActivity,
  updateCookingLiveActivity,
} from "@/lib/native/live-activity";
import {
  type CookingMethod,
  formatCookingMethodLabel,
  inferCookingMethod,
} from "@/lib/utils/infer-cooking-method";

type RecipeStep = Doc<"recipes">["steps"][number];
type CookingTimerStatus = "running" | "paused" | "idle" | "completed";
type TimerHydrationPhase = "waiting_user" | "waiting_timer_query" | "hydrated";

interface RestoredTimerState {
  stepIndex: number;
  timerEndAtMs: number | null;
  pausedRemainingSeconds: number | null;
}

interface PersistedTimerSession {
  stepIndex: number;
  timerStatus: CookingTimerStatus;
  timerEndAtMs?: number;
  pausedRemainingSeconds?: number;
}

export interface CurrentStepTiming {
  durationSeconds: number | null;
  timerEndAtMs: number | null;
  pausedRemainingSeconds: number | null;
  isRunning: boolean;
}

export interface CookingTimerState {
  activeStepIndex: number;
  stepCount: number;
  currentStep: RecipeStep | null;
  currentStepTiming: CurrentStepTiming;
  timerRemaining: number | null;
  timerRunning: boolean;
  stepDuration: number | null;
  isHydrated: boolean;
  currentMethod: CookingMethod;
  currentMethodLabel: string;
  inferredMethods: CookingMethod[];
  canGoPrevious: boolean;
  canGoNext: boolean;
  isLastStep: boolean;
  goNext: () => void;
  goPrevious: () => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  finishCooking: () => void;
}

function clampStepIndex(stepIndex: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  return Math.min(Math.max(Math.floor(stepIndex), 0), totalSteps - 1);
}

function normalizeRemainingSeconds(
  durationSeconds: number,
  remainingSeconds: number | null | undefined
): number {
  if (remainingSeconds === null || remainingSeconds === undefined) {
    return durationSeconds;
  }
  return Math.max(0, Math.min(durationSeconds, Math.ceil(remainingSeconds)));
}

function resolveTimerRemainingSeconds(
  stepDuration: number | null,
  timerEndAtMs: number | null,
  pausedRemainingSeconds: number | null,
  nowMs: number
): number | null {
  if (stepDuration === null) return null;

  if (timerEndAtMs !== null) {
    return Math.max(0, Math.ceil((timerEndAtMs - nowMs) / 1000));
  }

  if (pausedRemainingSeconds !== null) {
    return normalizeRemainingSeconds(stepDuration, pausedRemainingSeconds);
  }

  return stepDuration;
}

function resolveRestoredTimerState(
  steps: RecipeStep[],
  session: PersistedTimerSession,
  nowMs: number
): RestoredTimerState {
  if (steps.length === 0) {
    return { stepIndex: 0, timerEndAtMs: null, pausedRemainingSeconds: null };
  }

  const lastStepIndex = steps.length - 1;
  let stepIndex = clampStepIndex(session.stepIndex, steps.length);
  let timerEndAtMs = session.timerEndAtMs ?? null;

  while (true) {
    const stepDuration = steps[stepIndex]?.durationSeconds ?? null;

    if (stepDuration === null) {
      return { stepIndex, timerEndAtMs: null, pausedRemainingSeconds: null };
    }

    if (session.timerStatus === "running") {
      if (timerEndAtMs === null) {
        timerEndAtMs = nowMs + stepDuration * 1000;
      }

      if (timerEndAtMs > nowMs) {
        return { stepIndex, timerEndAtMs, pausedRemainingSeconds: null };
      }

      if (stepIndex >= lastStepIndex) {
        return { stepIndex, timerEndAtMs: null, pausedRemainingSeconds: 0 };
      }

      stepIndex += 1;
      const nextStepDuration = steps[stepIndex]?.durationSeconds ?? null;

      if (nextStepDuration === null) {
        return { stepIndex, timerEndAtMs: null, pausedRemainingSeconds: null };
      }

      timerEndAtMs += nextStepDuration * 1000;
      continue;
    }

    if (session.timerStatus === "paused") {
      return {
        stepIndex,
        timerEndAtMs: null,
        pausedRemainingSeconds: normalizeRemainingSeconds(
          stepDuration,
          session.pausedRemainingSeconds
        ),
      };
    }

    if (session.timerStatus === "completed") {
      if (stepIndex >= lastStepIndex) {
        return { stepIndex, timerEndAtMs: null, pausedRemainingSeconds: 0 };
      }

      stepIndex += 1;
      const nextStepDuration = steps[stepIndex]?.durationSeconds ?? null;

      if (nextStepDuration === null) {
        return { stepIndex, timerEndAtMs: null, pausedRemainingSeconds: null };
      }

      return {
        stepIndex,
        timerEndAtMs: nowMs + nextStepDuration * 1000,
        pausedRemainingSeconds: null,
      };
    }

    return {
      stepIndex,
      timerEndAtMs: null,
      pausedRemainingSeconds: stepDuration,
    };
  }
}

export function useCookingTimer(
  recipeId: Id<"recipes"> | null,
  recipeSteps: RecipeStep[]
): CookingTimerState {
  const { status: userStatus, userId } = useDevUser();
  const { applySnapshotUpdate, enqueueOperation, isOnline, snapshot } = useOfflineSync();

  const activeTimerSession = useQuery(
    api.cookingTimers.getActiveCookingTimer.getActiveCookingTimer,
    userStatus === "ready" && userId && recipeId && isOnline
      ? { recipeId }
      : "skip"
  );
  const offlineTimerSession = useMemo(
    () => (recipeId ? getActiveCookingTimerFromSnapshot(snapshot, recipeId) : null),
    [recipeId, snapshot]
  );
  const hydrationTimerSession = useMemo(() => {
    if (activeTimerSession !== undefined) {
      return activeTimerSession;
    }

    if (!isOnline) {
      return offlineTimerSession;
    }

    return undefined;
  }, [activeTimerSession, isOnline, offlineTimerSession]);

  const upsertActiveCookingTimer = useMutation(
    api.cookingTimers.upsertActiveCookingTimer.upsertActiveCookingTimer
  );
  const clearActiveCookingTimerMutation = useMutation(
    api.cookingTimers.clearActiveCookingTimer.clearActiveCookingTimer
  );

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [timerEndAtMs, setTimerEndAtMs] = useState<number | null>(null);
  const [pausedRemainingSeconds, setPausedRemainingSeconds] = useState<number | null>(null);
  const [hydrationPhase, setHydrationPhase] = useState<TimerHydrationPhase>("waiting_user");

  const hydrationKeyRef = useRef<string | null>(null);
  const lastPersistSignatureRef = useRef<string | null>(null);
  const liveActivityIdRef = useRef<string | null>(null);

  const liveActivityAvailable = useMemo(() => isLiveActivityAvailable(), []);
  const hasHydratedTimerState = hydrationPhase === "hydrated";

  const stepCount = recipeSteps.length;

  const inferredMethods = useMemo(
    () => recipeSteps.map((step) => inferCookingMethod(step.instruction).method),
    [recipeSteps]
  );

  const currentStep = stepCount > 0 ? recipeSteps[activeStepIndex] : null;
  const currentMethod = currentStep
    ? (inferredMethods[activeStepIndex] ?? "generic")
    : "generic";
  const currentMethodLabel = formatCookingMethodLabel(currentMethod);
  const stepDuration = currentStep?.durationSeconds ?? null;

  const timerRunning = stepDuration !== null && timerEndAtMs !== null;

  const timerRemaining = useMemo(() => {
    return resolveTimerRemainingSeconds(
      stepDuration,
      timerEndAtMs,
      pausedRemainingSeconds,
      Date.now()
    );
  }, [stepDuration, timerEndAtMs, pausedRemainingSeconds]);

  const currentStepTiming = useMemo<CurrentStepTiming>(
    () => ({
      durationSeconds: stepDuration,
      timerEndAtMs,
      pausedRemainingSeconds,
      isRunning: timerRunning,
    }),
    [pausedRemainingSeconds, stepDuration, timerEndAtMs, timerRunning]
  );

  const canGoPrevious = activeStepIndex > 0;
  const canGoNext = activeStepIndex < stepCount - 1;
  const isLastStep = activeStepIndex === stepCount - 1;

  const setStepState = useCallback(
    (
      nextStepIndex: number,
      options?: {
        autoStart?: boolean;
        timerEndAtMs?: number | null;
        pausedRemainingSeconds?: number | null;
      }
    ) => {
      if (recipeSteps.length === 0) {
        setActiveStepIndex(0);
        setTimerEndAtMs(null);
        setPausedRemainingSeconds(null);
        return;
      }

      const clampedStepIndex = clampStepIndex(nextStepIndex, recipeSteps.length);
      const nextStepDuration = recipeSteps[clampedStepIndex]?.durationSeconds ?? null;
      const now = Date.now();

      setActiveStepIndex(clampedStepIndex);

      if (nextStepDuration === null) {
        setTimerEndAtMs(null);
        setPausedRemainingSeconds(null);
        return;
      }

      const hasProvidedTimerState =
        options?.timerEndAtMs !== undefined ||
        options?.pausedRemainingSeconds !== undefined;

      if (hasProvidedTimerState) {
        if (options?.timerEndAtMs !== undefined) {
          setTimerEndAtMs(options.timerEndAtMs ?? null);
          setPausedRemainingSeconds(null);
          return;
        }

        setTimerEndAtMs(null);
        setPausedRemainingSeconds(
          normalizeRemainingSeconds(nextStepDuration, options?.pausedRemainingSeconds)
        );
        return;
      }

      const shouldAutoStart = options?.autoStart ?? true;

      if (shouldAutoStart) {
        setTimerEndAtMs(now + nextStepDuration * 1000);
        setPausedRemainingSeconds(null);
        return;
      }

      setTimerEndAtMs(null);
      setPausedRemainingSeconds(nextStepDuration);
    },
    [recipeSteps]
  );

  // Hydration key effect: reset state when recipeId or user changes
  useEffect(() => {
    const nextHydrationKey = recipeId ? String(recipeId) : null;

    if (hydrationKeyRef.current === nextHydrationKey) return;

    hydrationKeyRef.current = nextHydrationKey;
    setHydrationPhase(
      userStatus === "ready" && userId ? "waiting_timer_query" : "waiting_user"
    );
    setActiveStepIndex(0);
    setTimerEndAtMs(null);
    setPausedRemainingSeconds(null);
    lastPersistSignatureRef.current = null;

    if (liveActivityIdRef.current) {
      const activeLiveActivityId = liveActivityIdRef.current;
      liveActivityIdRef.current = null;
      void endCookingLiveActivity(activeLiveActivityId);
    }
  }, [recipeId, userId, userStatus]);

  // Hydration state machine
  useEffect(() => {
    if (recipeSteps.length === 0 || hasHydratedTimerState) return;

    if (stepCount === 0) {
      setHydrationPhase("hydrated");
      return;
    }

    if (userStatus === "loading") {
      if (hydrationPhase !== "waiting_user") {
        setHydrationPhase("waiting_user");
      }
      return;
    }

    if (userStatus === "error" || !userId) {
      setStepState(0, { autoStart: true });
      setHydrationPhase("hydrated");
      return;
    }

    if (hydrationPhase !== "waiting_timer_query") {
      setHydrationPhase("waiting_timer_query");
    }

    if (hydrationTimerSession === undefined) return;

    if (hydrationTimerSession) {
      const restoredState = resolveRestoredTimerState(
        recipeSteps,
        {
          stepIndex: hydrationTimerSession.stepIndex,
          timerStatus: hydrationTimerSession.timerStatus,
          timerEndAtMs: hydrationTimerSession.timerEndAtMs,
          pausedRemainingSeconds: hydrationTimerSession.pausedRemainingSeconds,
        },
        Date.now()
      );

      setStepState(restoredState.stepIndex, {
        timerEndAtMs: restoredState.timerEndAtMs,
        pausedRemainingSeconds: restoredState.pausedRemainingSeconds,
      });
    } else {
      setStepState(0, { autoStart: true });
    }

    setHydrationPhase("hydrated");
  }, [
    hasHydratedTimerState,
    hydrationTimerSession,
    hydrationPhase,
    recipeSteps,
    setStepState,
    stepCount,
    userId,
    userStatus,
  ]);

  const completeCurrentStep = useCallback(() => {
    if (!hasHydratedTimerState || !timerRunning || stepDuration === null) {
      return;
    }

    if (timerEndAtMs !== null && timerEndAtMs > Date.now()) {
      return;
    }

    if (Platform.OS !== "web") {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    if (activeStepIndex < stepCount - 1) {
      setStepState(activeStepIndex + 1, { autoStart: true });
      return;
    }

    setTimerEndAtMs(null);
    setPausedRemainingSeconds(0);
  }, [
    activeStepIndex,
    hasHydratedTimerState,
    setStepState,
    stepCount,
    stepDuration,
    timerEndAtMs,
    timerRunning,
  ]);

  // Timer completion: auto-advance or mark completed
  useEffect(() => {
    if (!hasHydratedTimerState || !timerRunning || timerEndAtMs === null) {
      return;
    }

    const remainingMs = timerEndAtMs - Date.now();

    if (remainingMs <= 0) {
      completeCurrentStep();
      return;
    }

    const timeoutId = setTimeout(() => {
      completeCurrentStep();
    }, remainingMs + 10);

    return () => clearTimeout(timeoutId);
  }, [
    completeCurrentStep,
    hasHydratedTimerState,
    timerEndAtMs,
    timerRunning,
  ]);

  // AppState foreground sync to catch elapsed timers while app was backgrounded.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState !== "active") return;
      completeCurrentStep();
    });
    return () => subscription.remove();
  }, [completeCurrentStep]);

  // Convex persistence
  useEffect(() => {
    if (
      !hasHydratedTimerState ||
      !recipeId ||
      !currentStep ||
      userStatus !== "ready" ||
      !userId
    ) {
      return;
    }

    let timerStatus: CookingTimerStatus;

    if (stepDuration === null) {
      timerStatus = "idle";
    } else if (timerRunning) {
      timerStatus = "running";
    } else if ((timerRemaining ?? 0) <= 0) {
      timerStatus = "completed";
    } else {
      timerStatus = "paused";
    }

    const payload = {
      stepIndex: activeStepIndex,
      timerStatus,
      stepDurationSeconds: stepDuration ?? undefined,
      pausedRemainingSeconds:
        stepDuration !== null && !timerRunning
          ? Math.max(0, timerRemaining ?? stepDuration)
          : undefined,
      timerEndAtMs: timerRunning ? timerEndAtMs ?? undefined : undefined,
    };

    const signature = JSON.stringify(payload);

    if (signature === lastPersistSignatureRef.current) return;

    lastPersistSignatureRef.current = signature;

    const clientUpdatedAt = Date.now();

    const persistTimerLocally = async () => {
      await applySnapshotUpdate((currentSnapshot) => {
        const existingTimer = currentSnapshot.activeCookingTimers.find(
          (timer) => String(timer.recipeId) === String(recipeId)
        );
        const nextTimer: Doc<"active_cooking_timers"> = {
          _id:
            existingTimer?._id ??
            (`offline-timer-${String(recipeId)}` as Id<"active_cooking_timers">),
          _creationTime: existingTimer?._creationTime ?? clientUpdatedAt,
          userId: existingTimer?.userId ?? userId,
          recipeId,
          stepIndex: payload.stepIndex,
          timerStatus: payload.timerStatus,
          stepDurationSeconds: payload.stepDurationSeconds,
          pausedRemainingSeconds: payload.pausedRemainingSeconds,
          timerEndAtMs: payload.timerEndAtMs,
          updatedAt: clientUpdatedAt,
        };

        return {
          ...currentSnapshot,
          activeCookingTimers: [
            ...currentSnapshot.activeCookingTimers.filter(
              (timer) => String(timer.recipeId) !== String(recipeId)
            ),
            nextTimer,
          ],
        };
      });
    };

    if (!isOnline) {
      void persistTimerLocally();
      void enqueueOperation({
        type: "upsertActiveCookingTimer",
        dedupeKey: `upsertActiveCookingTimer:${recipeId}`,
        payload: {
          recipeId: String(recipeId),
          stepIndex: payload.stepIndex,
          timerStatus: payload.timerStatus,
          stepDurationSeconds: payload.stepDurationSeconds,
          pausedRemainingSeconds: payload.pausedRemainingSeconds,
          timerEndAtMs: payload.timerEndAtMs,
          clientUpdatedAt,
        },
      });
      return;
    }

    void upsertActiveCookingTimer({
      recipeId,
      ...payload,
      clientUpdatedAt,
    }).catch(() => {
      void persistTimerLocally();
      void enqueueOperation({
        type: "upsertActiveCookingTimer",
        dedupeKey: `upsertActiveCookingTimer:${recipeId}`,
        payload: {
          recipeId: String(recipeId),
          stepIndex: payload.stepIndex,
          timerStatus: payload.timerStatus,
          stepDurationSeconds: payload.stepDurationSeconds,
          pausedRemainingSeconds: payload.pausedRemainingSeconds,
          timerEndAtMs: payload.timerEndAtMs,
          clientUpdatedAt,
        },
      });
    });
  }, [
    activeStepIndex,
    applySnapshotUpdate,
    currentStep,
    enqueueOperation,
    hasHydratedTimerState,
    isOnline,
    recipeId,
    stepDuration,
    timerEndAtMs,
    timerRemaining,
    timerRunning,
    upsertActiveCookingTimer,
    userId,
    userStatus,
  ]);

  // Live Activity sync
  useEffect(() => {
    if (!liveActivityAvailable || !currentStep || stepDuration === null) {
      if (liveActivityIdRef.current) {
        const activeLiveActivityId = liveActivityIdRef.current;
        liveActivityIdRef.current = null;
        void endCookingLiveActivity(activeLiveActivityId);
      }
      return;
    }

    const resolvedRemainingSeconds = timerRunning && timerEndAtMs !== null
      ? Math.max(0, Math.ceil((timerEndAtMs - Date.now()) / 1000))
      : Math.max(0, timerRemaining ?? stepDuration);
    const resolvedEndAtMs =
      timerEndAtMs ?? Date.now() + resolvedRemainingSeconds * 1000;

    const payload = {
      recipeTitle: "",
      stepLabel: currentMethodLabel,
      stepDescription: currentStep.instruction,
      stepIndex: activeStepIndex + 1,
      totalSteps: stepCount,
      remainingSeconds: resolvedRemainingSeconds,
      endAtMs: resolvedEndAtMs,
      isRunning: timerRunning,
    };

    let cancelled = false;

    const syncLiveActivity = async () => {
      if (!liveActivityIdRef.current) {
        if (!timerRunning) return;

        const activityId = await startCookingLiveActivity(payload);
        if (!cancelled && activityId) {
          liveActivityIdRef.current = activityId;
        }
        return;
      }

      await updateCookingLiveActivity(liveActivityIdRef.current, payload);
    };

    void syncLiveActivity();

    return () => {
      cancelled = true;
    };
  }, [
    activeStepIndex,
    currentMethodLabel,
    currentStep,
    liveActivityAvailable,
    stepCount,
    stepDuration,
    timerEndAtMs,
    timerRemaining,
    timerRunning,
  ]);

  const goNext = useCallback(() => {
    if (activeStepIndex >= stepCount - 1) return;
    setStepState(activeStepIndex + 1, { autoStart: true });
  }, [activeStepIndex, setStepState, stepCount]);

  const goPrevious = useCallback(() => {
    if (activeStepIndex <= 0) return;
    setStepState(activeStepIndex - 1, { autoStart: true });
  }, [activeStepIndex, setStepState]);

  const toggleTimer = useCallback(() => {
    if (stepDuration === null) return;

    const remainingSnapshot = resolveTimerRemainingSeconds(
      stepDuration,
      timerEndAtMs,
      pausedRemainingSeconds,
      Date.now()
    );
    const remaining =
      remainingSnapshot === null || remainingSnapshot <= 0
        ? stepDuration
        : remainingSnapshot;

    if (timerRunning) {
      setTimerEndAtMs(null);
      setPausedRemainingSeconds(remaining);
      return;
    }

    setTimerEndAtMs(Date.now() + remaining * 1000);
    setPausedRemainingSeconds(null);
  }, [pausedRemainingSeconds, stepDuration, timerEndAtMs, timerRunning]);

  const resetTimer = useCallback(() => {
    if (stepDuration === null) return;

    setTimerEndAtMs(Date.now() + stepDuration * 1000);
    setPausedRemainingSeconds(null);
  }, [stepDuration]);

  const finishCooking = useCallback(() => {
    if (Platform.OS !== "web") {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    if (liveActivityIdRef.current) {
      const activeLiveActivityId = liveActivityIdRef.current;
      liveActivityIdRef.current = null;
      void endCookingLiveActivity(activeLiveActivityId);
    }

    if (userStatus === "ready" && userId && recipeId) {
      const clientUpdatedAt = Date.now();
      const clearLocalTimer = async () => {
        await applySnapshotUpdate((currentSnapshot) => ({
          ...currentSnapshot,
          activeCookingTimers: currentSnapshot.activeCookingTimers.filter(
            (timer) => String(timer.recipeId) !== String(recipeId)
          ),
        }));
      };

      if (!isOnline) {
        void clearLocalTimer();
        void enqueueOperation({
          type: "clearActiveCookingTimer",
          dedupeKey: `clearActiveCookingTimer:${recipeId}`,
          payload: {
            recipeId: String(recipeId),
            clientUpdatedAt,
          },
        });
        return;
      }

      void clearActiveCookingTimerMutation({ recipeId }).catch(() => {
        void clearLocalTimer();
        void enqueueOperation({
          type: "clearActiveCookingTimer",
          dedupeKey: `clearActiveCookingTimer:${recipeId}`,
          payload: {
            recipeId: String(recipeId),
            clientUpdatedAt,
          },
        });
      });
    }
  }, [
    applySnapshotUpdate,
    clearActiveCookingTimerMutation,
    enqueueOperation,
    isOnline,
    recipeId,
    userId,
    userStatus,
  ]);

  return {
    activeStepIndex,
    stepCount,
    currentStep,
    currentStepTiming,
    timerRemaining,
    timerRunning,
    stepDuration,
    isHydrated: hasHydratedTimerState,
    currentMethod,
    currentMethodLabel,
    inferredMethods,
    canGoPrevious,
    canGoNext,
    isLastStep,
    goNext,
    goPrevious,
    toggleTimer,
    resetTimer,
    finishCooking,
  };
}
