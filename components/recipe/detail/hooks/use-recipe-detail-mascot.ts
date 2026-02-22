import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Doc } from "@/convex/_generated/dataModel";
import {
  trackMascotNudgeInteracted,
  trackMascotNudgeShown,
  trackMascotNudgeSuppressed,
} from "@/lib/mascot/analytics";
import { appendRecentNudgeIds, shouldShowNudge } from "@/lib/mascot/cooldown";
import {
  mascotCooldownMs,
  mascotMaxPerMinute,
  mascotNudgesEnabled,
} from "@/lib/mascot/feature-flags";
import { getNudgeTemplates } from "@/lib/mascot/message-pools";
import {
  createSeededRandom,
  getNudgeMessageVariant,
  selectMascotNudge,
} from "@/lib/mascot/selector";
import type {
  MascotNudge,
  MascotStateSnapshot,
  NudgeAnalyticsSource,
  NudgeContext,
} from "@/lib/mascot/types";

type RecipeDoc = Doc<"recipes">;
type NarrativeStepContent = NonNullable<NonNullable<RecipeDoc["narrativeContent"]>["stepNarratives"]>[number];
type AiStepNarrativeLine = {
  stepIndex: number;
  message: string;
};

interface AiNarrativeNudgePools {
  readonly contextMessages: Partial<Record<NudgeContext, readonly string[]>>;
  readonly stepNarrativeLines: readonly AiStepNarrativeLine[];
}

interface AiHeroNudgeSelectionResult {
  readonly nudge: MascotNudge | null;
  readonly hasContextMessages: boolean;
  readonly cooldownBlocked: boolean;
}

function normalizeNarrativeLine(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  return trimmed.replace(/\s+/g, " ");
}

function dedupeNarrativeMessages(messages: (string | null | undefined)[]): string[] {
  const deduped: string[] = [];
  const seen = new Set<string>();

  messages.forEach((message) => {
    const normalized = normalizeNarrativeLine(message);
    if (!normalized) {
      return;
    }

    const key = normalized.toLowerCase();
    if (seen.has(key)) {
      return;
    }

    seen.add(key);
    deduped.push(normalized);
  });

  return deduped;
}

function compareStepDistance(targetStepIndex: number, a: AiStepNarrativeLine, b: AiStepNarrativeLine): number {
  const aDistance = Math.abs(a.stepIndex - targetStepIndex);
  const bDistance = Math.abs(b.stepIndex - targetStepIndex);
  if (aDistance !== bDistance) {
    return aDistance - bDistance;
  }

  return a.stepIndex - b.stepIndex;
}

function selectAiStepNarrativeLine(
  stepNarrativeLines: readonly AiStepNarrativeLine[],
  targetStepIndex: number,
  usedStepIndices: ReadonlySet<number>,
): AiStepNarrativeLine | null {
  if (stepNarrativeLines.length === 0) {
    return null;
  }

  const exactMatch = stepNarrativeLines.find(
    (line) => line.stepIndex === targetStepIndex && !usedStepIndices.has(line.stepIndex),
  );
  if (exactMatch) {
    return exactMatch;
  }

  const unusedCandidates = stepNarrativeLines.filter(
    (line) => !usedStepIndices.has(line.stepIndex),
  );
  const candidatePool =
    unusedCandidates.length > 0 ? unusedCandidates : stepNarrativeLines;
  const sortedCandidates = [...candidatePool].sort((a, b) =>
    compareStepDistance(targetStepIndex, a, b),
  );

  return sortedCandidates[0] ?? null;
}

function buildAiNarrativeNudgePools(recipe: RecipeDoc | null): AiNarrativeNudgePools {
  const narrativeContent = recipe?.narrativeContent;
  if (!narrativeContent) {
    return {
      contextMessages: {},
      stepNarrativeLines: [],
    };
  }

  const stepLineByIndex = new Map<number, string>();
  const sortedStepNarratives = [...(narrativeContent.stepNarratives ?? [])].sort((a, b) => {
    if (a.stepIndex !== b.stepIndex) {
      return a.stepIndex - b.stepIndex;
    }

    return 0;
  });

  sortedStepNarratives.forEach((stepNarrative: NarrativeStepContent) => {
    const stepIndex = stepNarrative.stepIndex;
    if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepLineByIndex.has(stepIndex)) {
      return;
    }

    const mascotLine = normalizeNarrativeLine(stepNarrative.mascotLine);
    if (!mascotLine) {
      return;
    }

    stepLineByIndex.set(stepIndex, mascotLine);
  });

  const stepNarrativeLines = Array.from(stepLineByIndex.entries()).map(([stepIndex, message]) => ({
    stepIndex,
    message,
  }));
  const stepMessages = stepNarrativeLines.map((line) => line.message);
  const firstStepMessage = stepMessages[0];
  const lastStepMessage = stepMessages[stepMessages.length - 1];

  const recipeOpenedMessages = dedupeNarrativeMessages([
    narrativeContent.openingLine,
    firstStepMessage,
  ]);
  const stepStartMessages = dedupeNarrativeMessages(stepMessages);
  const streakMilestoneMessages = dedupeNarrativeMessages([
    narrativeContent.completionLine,
    lastStepMessage,
  ]);

  const contextMessages: Partial<Record<NudgeContext, readonly string[]>> = {};
  if (recipeOpenedMessages.length > 0) {
    contextMessages.recipe_opened = recipeOpenedMessages;
  }
  if (stepStartMessages.length > 0) {
    contextMessages.step_start = stepStartMessages;
  }
  if (streakMilestoneMessages.length > 0) {
    contextMessages.streak_milestone = streakMilestoneMessages;
  }

  return {
    contextMessages,
    stepNarrativeLines,
  };
}

function createAiNudgeFromMessage(
  context: NudgeContext,
  message: string,
  idPrefix: string,
  cooldownMs: number,
): MascotNudge | null {
  const templateDefaults = getNudgeTemplates(context)[0];
  if (!templateDefaults) {
    return null;
  }

  return {
    id: idPrefix,
    context,
    tone: templateDefaults.tone,
    message,
    motionPreset: templateDefaults.motionPreset,
    hapticPreset: templateDefaults.hapticPreset,
    cooldownMs,
    priority: templateDefaults.priority,
  };
}

function selectAiHeroNudge(
  context: NudgeContext,
  contextMessages: Partial<Record<NudgeContext, readonly string[]>>,
  options: {
    recentNudgeIds: readonly string[];
    lastShownAt: number | null;
    now: number;
    random?: () => number;
    cooldownMs: number;
  },
): AiHeroNudgeSelectionResult {
  const contextPool = contextMessages[context];
  if (!contextPool || contextPool.length === 0) {
    return {
      nudge: null,
      hasContextMessages: false,
      cooldownBlocked: false,
    };
  }

  if (!shouldShowNudge(options.lastShownAt, options.cooldownMs, options.now)) {
    return {
      nudge: null,
      hasContextMessages: true,
      cooldownBlocked: true,
    };
  }

  const messageVariant = getNudgeMessageVariant(
    contextPool,
    options.recentNudgeIds,
    `ai:${context}`,
    options.random,
  );
  if (!messageVariant) {
    return {
      nudge: null,
      hasContextMessages: true,
      cooldownBlocked: false,
    };
  }

  const nudge = createAiNudgeFromMessage(
    context,
    messageVariant.message,
    messageVariant.idSuffix,
    options.cooldownMs,
  );

  return {
    nudge,
    hasContextMessages: true,
    cooldownBlocked: false,
  };
}

interface UseRecipeDetailMascotInput {
  readonly recipe: RecipeDoc | null;
  readonly checkedIngredientCount: number;
  readonly displayServings: number;
  readonly nutritionError: string | null;
  readonly servingsError: string | null;
  readonly cookbookMembershipError: string | null;
}

export interface RecipeDetailMascotState {
  readonly heroNudge: MascotNudge | null;
  readonly isMascotNudgesEnabled: boolean;
  readonly stepPathNudges: Map<number, MascotNudge>;
  readonly handleHeroNudgePress: () => void;
}

export function useRecipeDetailMascot(
  input: UseRecipeDetailMascotInput,
): RecipeDetailMascotState {
  const {
    recipe,
    checkedIngredientCount,
    displayServings,
    nutritionError,
    servingsError,
    cookbookMembershipError,
  } = input;

  const [heroNudge, setHeroNudge] = useState<MascotNudge | null>(null);
  const isMascotNudgesEnabled = mascotNudgesEnabled;
  const recentNudgeIdsRef = useRef<string[]>([]);
  const lastNudgeAtRef = useRef<number | null>(null);
  const nudgesShownInLastMinuteRef = useRef<number[]>([]);
  const previousCheckedIngredientsRef = useRef(0);
  const previousServingsRef = useRef<number | null>(null);

  const recipeIngredientCount = recipe?.ingredients.length ?? 0;
  const recipeBaseServings = recipe?.servings ?? null;
  const activeRecipeId = recipe?._id ?? null;
  const aiNarrativeNudgePools = useMemo(() => buildAiNarrativeNudgePools(recipe), [recipe]);

  const mascotSnapshot = useMemo<MascotStateSnapshot>(
    () => ({
      recipeTitle: recipe?.title ?? "Recipe",
      totalIngredients: recipe?.ingredients.length ?? 0,
      checkedIngredientCount,
      baseServings: recipe?.servings ?? displayServings,
      currentServings: displayServings,
      totalSteps: recipe?.steps.length ?? 0,
      hasDurationSteps: recipe?.steps.some((step) => Boolean(step.durationSeconds)) ?? false,
      hasNutritionError: Boolean(nutritionError),
      hasServingError: Boolean(servingsError),
    }),
    [
      checkedIngredientCount,
      displayServings,
      nutritionError,
      recipe,
      servingsError,
    ],
  );

  const stepPathSnapshot = useMemo<MascotStateSnapshot>(
    () => ({
      recipeTitle: recipe?.title ?? "Recipe",
      totalIngredients: recipe?.ingredients.length ?? 0,
      checkedIngredientCount: 0,
      baseServings: recipe?.servings ?? 1,
      currentServings: recipe?.servings ?? 1,
      totalSteps: recipe?.steps.length ?? 0,
      hasDurationSteps: recipe?.steps.some((step) => Boolean(step.durationSeconds)) ?? false,
      hasNutritionError: false,
      hasServingError: false,
    }),
    [recipe],
  );

  const mascotSnapshotRef = useRef(mascotSnapshot);
  useEffect(() => {
    mascotSnapshotRef.current = mascotSnapshot;
  }, [mascotSnapshot]);

  const emitMascotNudge = useCallback(
    (
      context: NudgeContext,
      source: NudgeAnalyticsSource,
      options?: { cooldownMs?: number; now?: number; random?: () => number },
    ) => {
      if (!isMascotNudgesEnabled) {
        trackMascotNudgeSuppressed(context, "feature_disabled", source);
        return null;
      }

      const now = options?.now ?? Date.now();
      const nudgesInWindow = nudgesShownInLastMinuteRef.current.filter(
        (timestamp) => now - timestamp < 60_000,
      );
      nudgesShownInLastMinuteRef.current = nudgesInWindow;

      if (nudgesInWindow.length >= mascotMaxPerMinute) {
        trackMascotNudgeSuppressed(context, "rate_limited", source);
        return null;
      }

      const effectiveCooldownMs = options?.cooldownMs ?? mascotCooldownMs;
      const aiNudgeResult = selectAiHeroNudge(
        context,
        aiNarrativeNudgePools.contextMessages,
        {
          recentNudgeIds: recentNudgeIdsRef.current,
          lastShownAt: lastNudgeAtRef.current,
          now,
          random: options?.random,
          cooldownMs: effectiveCooldownMs,
        },
      );

      if (aiNudgeResult.cooldownBlocked) {
        trackMascotNudgeSuppressed(context, "cooldown", source);
        return null;
      }

      const nextNudgeFromFallback = aiNudgeResult.hasContextMessages
        ? null
        : selectMascotNudge(mascotSnapshotRef.current, {
            preferredContext: context,
            recentNudgeIds: recentNudgeIdsRef.current,
            lastShownAt: lastNudgeAtRef.current,
            now,
            random: options?.random,
            cooldownMs: effectiveCooldownMs,
          });

      const nextNudge = aiNudgeResult.nudge ?? nextNudgeFromFallback;
      if (!nextNudge) {
        trackMascotNudgeSuppressed(context, "cooldown", source);
        return null;
      }

      setHeroNudge(nextNudge);
      recentNudgeIdsRef.current = appendRecentNudgeIds(recentNudgeIdsRef.current, nextNudge.id);
      lastNudgeAtRef.current = now;
      nudgesShownInLastMinuteRef.current = [...nudgesInWindow, now];
      trackMascotNudgeShown(nextNudge, source);
      return nextNudge;
    },
    [aiNarrativeNudgePools.contextMessages, isMascotNudgesEnabled],
  );

  const handleHeroNudgePress = useCallback(() => {
    if (!heroNudge) {
      return;
    }

    trackMascotNudgeInteracted(heroNudge, "manual");
    void emitMascotNudge(heroNudge.context, "manual", { cooldownMs: 0 });
  }, [emitMascotNudge, heroNudge]);

  const stepPathNudges = useMemo(() => {
    if (!isMascotNudgesEnabled || !recipe) {
      return new Map<number, MascotNudge>();
    }

    const generated = new Map<number, MascotNudge>();
    let generatedRecentNudges: string[] = [];
    let generatedLastShownAt: number | null = null;
    const usedAiStepIndices = new Set<number>();

    recipe.steps.forEach((_, index) => {
      const isLast = index === recipe.steps.length - 1;
      const shouldShowNudge = index > 0 && index % 2 === 0 && !isLast;
      if (!shouldShowNudge) {
        return;
      }

      const context: NudgeContext =
        index >= recipe.steps.length - 2 ? "streak_milestone" : "step_start";
      const now = 10_000 + index * 12_000;
      const aiStepLine = selectAiStepNarrativeLine(
        aiNarrativeNudgePools.stepNarrativeLines,
        index,
        usedAiStepIndices,
      );
      if (aiStepLine) {
        const aiNudge = createAiNudgeFromMessage(
          context,
          aiStepLine.message,
          `ai:step_path:${index}:${aiStepLine.stepIndex}`,
          0,
        );
        if (aiNudge) {
          generated.set(index, aiNudge);
          generatedRecentNudges = appendRecentNudgeIds(generatedRecentNudges, aiNudge.id);
          generatedLastShownAt = now;
          usedAiStepIndices.add(aiStepLine.stepIndex);
          return;
        }
      }

      const seededRandom = createSeededRandom(`${recipe._id}:${index}:step-nudge`);
      const nudge = selectMascotNudge(stepPathSnapshot, {
        preferredContext: context,
        recentNudgeIds: generatedRecentNudges,
        lastShownAt: generatedLastShownAt,
        now,
        random: seededRandom,
        cooldownMs: 0,
      });

      if (!nudge) {
        return;
      }

      generated.set(index, nudge);
      generatedRecentNudges = appendRecentNudgeIds(generatedRecentNudges, nudge.id);
      generatedLastShownAt = now;
    });

    return generated;
  }, [aiNarrativeNudgePools.stepNarrativeLines, isMascotNudgesEnabled, recipe, stepPathSnapshot]);

  useEffect(() => {
    if (!activeRecipeId || recipeBaseServings === null) {
      return;
    }

    recentNudgeIdsRef.current = [];
    lastNudgeAtRef.current = null;
    nudgesShownInLastMinuteRef.current = [];
    previousCheckedIngredientsRef.current = 0;
    previousServingsRef.current = recipeBaseServings;
    setHeroNudge(null);

    if (isMascotNudgesEnabled) {
      void emitMascotNudge("recipe_opened", "hero_card", { cooldownMs: 0 });
    }
  }, [activeRecipeId, emitMascotNudge, isMascotNudgesEnabled, recipeBaseServings]);

  useEffect(() => {
    if (!activeRecipeId || !isMascotNudgesEnabled) {
      return;
    }

    const previousCheckedCount = previousCheckedIngredientsRef.current;
    if (checkedIngredientCount === previousCheckedCount) {
      return;
    }

    if (checkedIngredientCount > previousCheckedCount) {
      const isMilestone =
        recipeIngredientCount > 0 &&
        (checkedIngredientCount === recipeIngredientCount ||
          checkedIngredientCount === Math.ceil(recipeIngredientCount / 2));
      void emitMascotNudge(
        isMilestone ? "streak_milestone" : "ingredients_review",
        "ingredients",
      );
    }

    previousCheckedIngredientsRef.current = checkedIngredientCount;
  }, [
    activeRecipeId,
    checkedIngredientCount,
    emitMascotNudge,
    isMascotNudgesEnabled,
    recipeIngredientCount,
  ]);

  useEffect(() => {
    if (!activeRecipeId || !isMascotNudgesEnabled || recipeBaseServings === null) {
      return;
    }

    const previousServings = previousServingsRef.current;
    if (previousServings === null) {
      previousServingsRef.current = displayServings;
      return;
    }

    const servingsChanged = previousServings !== displayServings;
    const isAdjustedFromBase = displayServings !== recipeBaseServings;
    if (servingsChanged && isAdjustedFromBase) {
      void emitMascotNudge("servings_adjusted", "servings");
    }

    previousServingsRef.current = displayServings;
  }, [
    activeRecipeId,
    displayServings,
    emitMascotNudge,
    isMascotNudgesEnabled,
    recipeBaseServings,
  ]);

  useEffect(() => {
    if (!isMascotNudgesEnabled) {
      return;
    }

    if (!nutritionError && !servingsError && !cookbookMembershipError) {
      return;
    }

    void emitMascotNudge("error_recovery", "error", { cooldownMs: 0 });
  }, [
    cookbookMembershipError,
    emitMascotNudge,
    isMascotNudgesEnabled,
    nutritionError,
    servingsError,
  ]);

  return {
    heroNudge,
    isMascotNudgesEnabled,
    stepPathNudges,
    handleHeroNudgePress,
  };
}
