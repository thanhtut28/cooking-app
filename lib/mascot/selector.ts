import { getNudgeTemplates } from "@/lib/mascot/message-pools";
import { shouldShowNudge } from "@/lib/mascot/cooldown";
import type {
  MascotNudge,
  MascotStateSnapshot,
  NudgeContext,
  NudgeTemplate,
} from "@/lib/mascot/types";

const DEFAULT_CONTEXT_PRIORITY: readonly NudgeContext[] = [
  "error_recovery",
  "streak_milestone",
  "step_complete",
  "servings_adjusted",
  "ingredients_review",
  "step_start",
  "timer_done",
  "timer_running",
  "idle_prompt",
  "recipe_opened",
];

type SelectMascotNudgeOptions = {
  preferredContext?: NudgeContext;
  recentNudgeIds?: readonly string[];
  lastShownAt?: number | null;
  now?: number;
  random?: () => number;
  cooldownMs?: number;
};

type MessageVariant = {
  idSuffix: string;
  message: string;
};

export function getNudgeMessageVariant(
  messages: readonly string[],
  recentNudgeIds: readonly string[] = [],
  idPrefix: string = "nudge",
  random: () => number = Math.random,
): MessageVariant | null {
  if (messages.length === 0) {
    return null;
  }

  const candidates = messages
    .map((message, index) => ({
      idSuffix: `${idPrefix}:${index}`,
      message,
    }))
    .filter(candidate => !recentNudgeIds.includes(candidate.idSuffix));

  const available = candidates.length > 0
    ? candidates
    : messages.map((message, index) => ({
        idSuffix: `${idPrefix}:${index}`,
        message,
      }));

  const chosenIndex = Math.floor(random() * available.length);
  return available[chosenIndex] ?? null;
}

function resolveContextFromSnapshot(snapshot: MascotStateSnapshot): NudgeContext | null {
  if (snapshot.hasNutritionError || snapshot.hasServingError) {
    return "error_recovery";
  }

  if (snapshot.totalIngredients > 0 && snapshot.checkedIngredientCount === snapshot.totalIngredients) {
    return "streak_milestone";
  }

  if (snapshot.currentServings !== snapshot.baseServings) {
    return "servings_adjusted";
  }

  if (snapshot.checkedIngredientCount > 0) {
    return "ingredients_review";
  }

  if (snapshot.totalSteps > 0) {
    return "step_start";
  }

  return "recipe_opened";
}

function selectTemplate(
  context: NudgeContext,
  random: () => number,
): NudgeTemplate | null {
  const templates = getNudgeTemplates(context);
  if (templates.length === 0) {
    return null;
  }

  const index = Math.floor(random() * templates.length);
  return templates[index] ?? null;
}

export function selectMascotNudge(
  snapshot: MascotStateSnapshot,
  options: SelectMascotNudgeOptions = {},
): MascotNudge | null {
  const {
    preferredContext,
    recentNudgeIds = [],
    lastShownAt,
    random = Math.random,
    now = Date.now(),
    cooldownMs,
  } = options;

  const contextCandidates: NudgeContext[] = preferredContext
    ? [preferredContext]
    : [
        resolveContextFromSnapshot(snapshot) ?? "recipe_opened",
        ...DEFAULT_CONTEXT_PRIORITY,
      ];

  const uniqueContexts = [...new Set(contextCandidates)];

  for (const context of uniqueContexts) {
    const template = selectTemplate(context, random);
    if (!template) {
      continue;
    }

    const effectiveCooldown = cooldownMs ?? template.cooldownMs;
    if (!shouldShowNudge(lastShownAt, effectiveCooldown, now)) {
      continue;
    }

    const variant = getNudgeMessageVariant(template.messages, recentNudgeIds, context, random);
    if (!variant) {
      continue;
    }

    return {
      id: variant.idSuffix,
      context,
      tone: template.tone,
      message: variant.message,
      motionPreset: template.motionPreset,
      hapticPreset: template.hapticPreset,
      cooldownMs: effectiveCooldown,
      priority: template.priority,
    } satisfies MascotNudge;
  }

  return null;
}

export function createSeededRandom(seedInput: string): () => number {
  let seed = 0;

  for (let index = 0; index < seedInput.length; index += 1) {
    seed = (seed * 31 + seedInput.charCodeAt(index)) >>> 0;
  }

  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
