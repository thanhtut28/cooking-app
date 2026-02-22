import { inferCookingMethod, type CookingMethod } from "../utils/infer-cooking-method";

export type SkillKey = "knife" | "heat" | "flavor";
export type StepType = "timer" | "checklist" | "narrative";
export type StepInteractionType = "checklist_complete" | "timer_complete";

export interface SkillWeights {
  knife: number;
  heat: number;
  flavor: number;
}

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface NarrativeChecklistHint {
  id?: string;
  text: string;
  xpEligible?: boolean;
}

export interface StepNarrativeHint {
  stepIndex: number;
  assistantInstruction?: string;
  mascotLine?: string;
  checklistItems?: NarrativeChecklistHint[];
  skillTip?: string;
}

export interface StepEnhancement {
  stepType: StepType;
  checklistItems: ChecklistItem[];
  skillTip?: string;
  primarySkill: SkillKey;
  skillWeights: SkillWeights;
  flavorWeight: number;
  textureWeight: number;
}

export interface RecipeStepLike {
  instruction: string;
  durationSeconds?: number;
}

const LEVEL_TITLES = [
  "Kitchen Rookie",
  "Prep Apprentice",
  "Station Keeper",
  "Sauce Crafter",
  "Flavor Builder",
  "Pan Whisperer",
  "Fire Tuner",
  "Texture Smith",
  "Aroma Curator",
  "Home Chef",
  "Kitchen Pathfinder",
  "Spice Cartographer",
  "Heat Artisan",
  "Balance Composer",
  "Course Architect",
  "Service Conductor",
  "Palate Mentor",
  "Signature Maker",
  "House Virtuoso",
  "Culinary Luminary",
] as const;

const CHECKLIST_SPLIT_PATTERN =
  /\s*(?:\.\s+|;\s+|,\s+|\s+\bthen\b\s+|\s+\band\b\s+|\s+\bafter\b\s+|\s+\bnext\b\s+)\s*/gi;

const STEP_PREFIX_PATTERN = /^(?:step\s*)?(?:\(\d{1,3}\)|\d{1,3}[.)])\s*/i;

const KNIFE_HINT_PATTERN = /\b(chop|dice|mince|slice|julienne|cube|trim|peel)\b/i;
const HEAT_HINT_PATTERN =
  /\b(boil|simmer|fry|saute|bake|roast|grill|steam|heat|sear|cook|reduce|timer)\b/i;
const FLAVOR_HINT_PATTERN =
  /\b(season|salt|pepper|spice|marinate|taste|sauce|herb|aroma|acid|vinegar|zest)\b/i;

const VERB_START_PATTERN =
  /^(add|mix|stir|whisk|chop|dice|mince|slice|peel|heat|cook|boil|simmer|fry|saute|bake|roast|grill|steam|season|serve|plate|rest)\b/i;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeInstruction(rawInstruction: string): string {
  return rawInstruction
    .replace(STEP_PREFIX_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeChecklistChunk(chunk: string): string {
  const trimmed = chunk.replace(/\s+/g, " ").trim();
  if (!trimmed) {
    return "";
  }
  const normalized = trimmed.replace(/^[,:-]+/, "").trim();
  if (!normalized) {
    return "";
  }
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function stableHash(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash +=
      (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return hash >>> 0;
}

function stableChecklistItemId(
  stepIndex: number,
  text: string,
  chunkIndex: number,
): string {
  const fingerprint = `${stepIndex}:${chunkIndex}:${text.toLowerCase()}`;
  return `c-${stableHash(fingerprint).toString(36).slice(0, 8)}`;
}

function normalizeWeights(input: SkillWeights): SkillWeights {
  const knife = Math.max(0, input.knife);
  const heat = Math.max(0, input.heat);
  const flavor = Math.max(0, input.flavor);
  const total = knife + heat + flavor;

  if (total <= 0) {
    return { knife: 34, heat: 33, flavor: 33 };
  }

  const scaledKnife = Math.round((knife / total) * 100);
  const scaledHeat = Math.round((heat / total) * 100);
  let scaledFlavor = 100 - scaledKnife - scaledHeat;

  if (scaledFlavor < 0) {
    scaledFlavor = 0;
  }

  const correctedTotal = scaledKnife + scaledHeat + scaledFlavor;
  if (correctedTotal !== 100) {
    scaledFlavor += 100 - correctedTotal;
  }

  return {
    knife: scaledKnife,
    heat: scaledHeat,
    flavor: scaledFlavor,
  };
}

function baseWeightsForMethod(method: CookingMethod): SkillWeights {
  switch (method) {
    case "chopping":
      return { knife: 68, heat: 12, flavor: 20 };
    case "mixing":
      return { knife: 46, heat: 20, flavor: 34 };
    case "frying":
    case "boiling":
    case "grilling":
    case "sauteing":
    case "baking":
    case "steaming":
    case "simmering":
    case "roasting":
    case "braising":
    case "poaching":
    case "pressure-cooking":
    case "slow-cooking":
      return { knife: 18, heat: 62, flavor: 20 };
    case "marinating":
    case "plating":
    case "resting":
      return { knife: 16, heat: 22, flavor: 62 };
    default:
      return { knife: 28, heat: 30, flavor: 42 };
  }
}

export function getPrimarySkill(skillWeights: SkillWeights): SkillKey {
  if (
    skillWeights.knife >= skillWeights.heat &&
    skillWeights.knife >= skillWeights.flavor
  ) {
    return "knife";
  }
  if (skillWeights.heat >= skillWeights.flavor) {
    return "heat";
  }
  return "flavor";
}

export function getSkillWeightsForStep(
  instruction: string,
  method?: CookingMethod,
): SkillWeights {
  const resolvedMethod = method ?? inferCookingMethod(instruction).method;
  const base = baseWeightsForMethod(resolvedMethod);
  const normalizedInstruction = normalizeInstruction(instruction).toLowerCase();

  const adjusted: SkillWeights = { ...base };
  if (KNIFE_HINT_PATTERN.test(normalizedInstruction)) {
    adjusted.knife += 18;
  }
  if (HEAT_HINT_PATTERN.test(normalizedInstruction)) {
    adjusted.heat += 14;
  }
  if (FLAVOR_HINT_PATTERN.test(normalizedInstruction)) {
    adjusted.flavor += 18;
  }

  return normalizeWeights(adjusted);
}

export function splitSkillXp(
  xpDelta: number,
  skillWeights: SkillWeights,
): SkillWeights {
  if (xpDelta <= 0) {
    return { knife: 0, heat: 0, flavor: 0 };
  }

  const weightedKnife = Math.floor((xpDelta * skillWeights.knife) / 100);
  const weightedHeat = Math.floor((xpDelta * skillWeights.heat) / 100);
  const weightedFlavor = Math.floor((xpDelta * skillWeights.flavor) / 100);
  let remainder = xpDelta - (weightedKnife + weightedHeat + weightedFlavor);

  const primary = getPrimarySkill(skillWeights);
  const result: SkillWeights = {
    knife: weightedKnife,
    heat: weightedHeat,
    flavor: weightedFlavor,
  };

  if (remainder > 0) {
    result[primary] += remainder;
    remainder = 0;
  }
  if (remainder < 0) {
    result[primary] = Math.max(0, result[primary] + remainder);
  }

  return result;
}

export function getSkillLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 80)) + 1);
}

export function getLevelTitle(level: number): string {
  if (level <= 0) {
    return LEVEL_TITLES[0];
  }
  if (level <= LEVEL_TITLES.length) {
    return LEVEL_TITLES[level - 1];
  }
  const overflow = level - LEVEL_TITLES.length;
  return `${LEVEL_TITLES[LEVEL_TITLES.length - 1]} +${overflow}`;
}

export function getSkillTip(
  primarySkill: SkillKey,
  method: CookingMethod,
): string | undefined {
  if (method === "generic") {
    return undefined;
  }

  if (primarySkill === "knife") {
    return "Knife Tip: Larger cuts hold texture during longer cooking.";
  }
  if (primarySkill === "heat") {
    if (method === "simmering" || method === "boiling") {
      return "Heat Tip: Keep a gentle simmer for control and cleaner flavor.";
    }
    return "Heat Tip: Stable heat builds consistency better than frequent changes.";
  }
  if (method === "marinating" || method === "resting") {
    return "Flavor Tip: Rest time helps flavor distribute more evenly.";
  }
  return "Flavor Tip: Season in small layers and taste before final adjustment.";
}

export function getFlavorTextureWeights(
  method: CookingMethod,
  instruction: string,
): { flavorWeight: number; textureWeight: number } {
  const normalizedInstruction = instruction.toLowerCase();
  let flavorWeight = 2;
  let textureWeight = 2;

  switch (method) {
    case "chopping":
      flavorWeight = 1;
      textureWeight = 4;
      break;
    case "simmering":
    case "boiling":
    case "braising":
      flavorWeight = 4;
      textureWeight = 2;
      break;
    case "frying":
    case "grilling":
    case "roasting":
    case "baking":
      flavorWeight = 3;
      textureWeight = 4;
      break;
    case "marinating":
    case "plating":
      flavorWeight = 4;
      textureWeight = 1;
      break;
    default:
      flavorWeight = 2;
      textureWeight = 2;
      break;
  }

  if (/\b(crisp|char|sear|slice|dice|chunk)\b/i.test(normalizedInstruction)) {
    textureWeight += 1;
  }
  if (/\b(season|sauce|spice|herb|aroma|taste|reduce)\b/i.test(normalizedInstruction)) {
    flavorWeight += 1;
  }

  return {
    flavorWeight: clamp(flavorWeight, 1, 5),
    textureWeight: clamp(textureWeight, 1, 5),
  };
}

export function deterministicXpFromKey(
  key: string,
  min = 1,
  max = 10,
): number {
  const floor = Math.floor(min);
  const ceiling = Math.max(floor, Math.floor(max));
  const range = ceiling - floor + 1;
  const hash = stableHash(key);
  return floor + (hash % range);
}

export function deriveChecklistItems(
  instruction: string,
  stepIndex: number,
): ChecklistItem[] {
  const normalized = normalizeInstruction(instruction);
  if (!normalized) {
    return [];
  }

  const rawChunks = normalized
    .split(CHECKLIST_SPLIT_PATTERN)
    .map((chunk) => normalizeChecklistChunk(chunk))
    .filter(Boolean);

  const uniqueChunks: string[] = [];
  for (const chunk of rawChunks) {
    const fingerprint = chunk.toLowerCase();
    if (uniqueChunks.some((item) => item.toLowerCase() === fingerprint)) {
      continue;
    }
    uniqueChunks.push(chunk);
  }

  const conciseChunks = uniqueChunks
    .filter((chunk) => chunk.length >= 4 && chunk.length <= 90)
    .filter((chunk) => VERB_START_PATTERN.test(chunk));

  const selected = (conciseChunks.length > 0 ? conciseChunks : uniqueChunks).slice(0, 4);

  return selected.map((text, chunkIndex) => ({
    id: stableChecklistItemId(stepIndex, text, chunkIndex),
    text,
  }));
}

function inferStepType(
  step: RecipeStepLike,
  checklistItems: ChecklistItem[],
): StepType {
  if ((step.durationSeconds ?? 0) > 0) {
    return "timer";
  }
  if (checklistItems.length >= 1) {
    return "checklist";
  }
  return "narrative";
}

export function buildStepEnhancement(
  step: RecipeStepLike,
  stepIndex: number,
  narrativeHint?: StepNarrativeHint,
): StepEnhancement {
  const method = inferCookingMethod(step.instruction).method;
  const hintedChecklistItems =
    narrativeHint?.checklistItems
      ?.map((item, hintIndex) => {
        const normalizedText = normalizeChecklistChunk(item.text);
        if (!normalizedText) {
          return null;
        }
        return {
          id: item.id && item.id.trim().length > 0
            ? item.id.trim()
            : stableChecklistItemId(stepIndex, normalizedText, hintIndex),
          text: normalizedText,
        } satisfies ChecklistItem;
      })
      .filter((item): item is ChecklistItem => item !== null) ?? [];

  const checklistItems =
    hintedChecklistItems.length > 0
      ? hintedChecklistItems
      : deriveChecklistItems(step.instruction, stepIndex);
  const stepType = inferStepType(step, checklistItems);
  const skillWeights = getSkillWeightsForStep(step.instruction, method);
  const primarySkill = getPrimarySkill(skillWeights);
  const { flavorWeight, textureWeight } = getFlavorTextureWeights(
    method,
    step.instruction,
  );

  return {
    stepType,
    checklistItems,
    skillTip: narrativeHint?.skillTip?.trim() || getSkillTip(primarySkill, method),
    primarySkill,
    skillWeights,
    flavorWeight,
    textureWeight,
  };
}

export function buildStepEnhancements(
  steps: RecipeStepLike[],
  narrativeHints: StepNarrativeHint[] = [],
): StepEnhancement[] {
  const hintMap = new Map<number, StepNarrativeHint>();
  for (const hint of narrativeHints) {
    if (!Number.isInteger(hint.stepIndex) || hint.stepIndex < 0) {
      continue;
    }
    hintMap.set(hint.stepIndex, hint);
  }

  return steps.map((step, index) =>
    buildStepEnhancement(step, index, hintMap.get(index)),
  );
}
