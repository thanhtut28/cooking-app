import type {
  NarrativeChecklistHint,
  StepNarrativeHint,
} from "../../../../lib/gamification/progression";
import type { NutritionTotals } from "../../types";
import type { OpenAiNarrativeError } from "./mode";

export function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

export function toNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length > 0 ? normalized : undefined;
}

export function toNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

export function toPositiveDuration(value: unknown): number | undefined {
  const candidate = toNumber(value);
  if (candidate === undefined || candidate <= 0) {
    return undefined;
  }
  return Math.round(Math.min(candidate, 8 * 60 * 60));
}

export function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((entry) => toNonEmptyString(entry))
    .filter((entry): entry is string => entry !== undefined);
}

function stableHash(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return hash >>> 0;
}

export function stableChecklistItemId(stepIndex: number, text: string, itemIndex: number): string {
  const fingerprint = `${stepIndex}:${itemIndex}:${text.toLowerCase()}`;
  return `ai-${stableHash(fingerprint).toString(36).slice(0, 8)}`;
}

function normalizeChecklistHints(
  value: unknown,
  stepIndex: number
): NarrativeChecklistHint[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const checklist: NarrativeChecklistHint[] = [];
  value.forEach((raw, index) => {
    const record = asRecord(raw);
    if (!record) {
      return;
    }

    const text = toNonEmptyString(record.text);
    if (!text) {
      return;
    }

    const id = toNonEmptyString(record.id) ?? stableChecklistItemId(stepIndex, text, index);
    const xpEligible = typeof record.xpEligible === "boolean" ? record.xpEligible : undefined;

    checklist.push({
      id,
      text,
      xpEligible,
    });
  });

  return checklist.length > 0 ? checklist : undefined;
}

function normalizeStepNarrativeHints(value: unknown): StepNarrativeHint[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const hints: StepNarrativeHint[] = [];
  value.forEach((entry) => {
    const record = asRecord(entry);
    if (!record) {
      return;
    }

    const stepIndex = toNumber(record.stepIndex);
    if (stepIndex === undefined) {
      return;
    }

    const roundedStepIndex = Math.trunc(stepIndex);
    if (roundedStepIndex < 0) {
      return;
    }

    hints.push({
      stepIndex: roundedStepIndex,
      assistantInstruction: toNonEmptyString(record.assistantInstruction),
      mascotLine: toNonEmptyString(record.mascotLine),
      checklistItems: normalizeChecklistHints(record.checklistItems, roundedStepIndex),
      skillTip: toNonEmptyString(record.skillTip),
    });
  });

  return hints;
}

function toNutritionTotals(value: unknown): NutritionTotals | null {
  const record = asRecord(value);
  if (!record) {
    return null;
  }

  const caloriesKcal = toNumber(record.caloriesKcal);
  const proteinG = toNumber(record.proteinG);
  const carbsG = toNumber(record.carbsG);
  const fatG = toNumber(record.fatG);
  const fiberG = toNumber(record.fiberG);
  const sugarG = toNumber(record.sugarG);
  const sodiumMg = toNumber(record.sodiumMg);

  if (
    caloriesKcal === undefined ||
    proteinG === undefined ||
    carbsG === undefined ||
    fatG === undefined ||
    fiberG === undefined ||
    sugarG === undefined ||
    sodiumMg === undefined
  ) {
    return null;
  }

  return {
    caloriesKcal: Math.max(0, Math.round(caloriesKcal)),
    proteinG: Math.max(0, Math.round(proteinG * 10) / 10),
    carbsG: Math.max(0, Math.round(carbsG * 10) / 10),
    fatG: Math.max(0, Math.round(fatG * 10) / 10),
    fiberG: Math.max(0, Math.round(fiberG * 10) / 10),
    sugarG: Math.max(0, Math.round(sugarG * 10) / 10),
    sodiumMg: Math.max(0, Math.round(sodiumMg)),
  };
}

export function parseAiRecipeShape(input: { payload: Record<string, unknown> }): {
  title?: string;
  description?: string;
  rewrittenSteps?: { instruction?: string; durationSeconds?: number }[];
  stepHints: StepNarrativeHint[];
  openingLine?: string;
  completionLine?: string;
  nutritionNotes: string[];
  aiNutritionTotals: NutritionTotals | null;
} {
  const root = input.payload;

  const rewrittenSteps = Array.isArray(root.steps)
    ? root.steps.map((entry) => {
        const record = asRecord(entry);
        return {
          instruction: toNonEmptyString(record?.instruction),
          durationSeconds: toPositiveDuration(record?.durationSeconds),
        };
      })
    : undefined;

  const narrativeRecord = asRecord(root.narrativeContent);
  const stepHints = normalizeStepNarrativeHints(narrativeRecord?.stepNarratives);
  const openingLine = toNonEmptyString(narrativeRecord?.openingLine);
  const completionLine = toNonEmptyString(narrativeRecord?.completionLine);
  const nutritionNotes = toStringArray(narrativeRecord?.nutritionNotes);

  const explicitNutritionTotals =
    toNutritionTotals(root.nutritionTotals) ??
    toNutritionTotals(asRecord(root.nutrition)?.totals);

  return {
    title: toNonEmptyString(root.title),
    description: toNonEmptyString(root.description),
    rewrittenSteps,
    stepHints,
    openingLine,
    completionLine,
    nutritionNotes,
    aiNutritionTotals: explicitNutritionTotals,
  };
}

export function formatFailureLabel(error: OpenAiNarrativeError): string {
  if (error.kind === "invalid_json") {
    return "[invalid_json] OpenAI structured output was malformed or truncated.";
  }
  if (error.kind === "schema_mismatch") {
    return "[schema_mismatch] OpenAI output did not satisfy required schema.";
  }
  if (error.kind === "no_output") {
    return "[no_output] OpenAI returned no output payload.";
  }
  if (error.kind === "provider_refusal") {
    return "[provider_refusal] OpenAI refused or safety-blocked the response.";
  }
  return `[${error.kind}] ${error.message}`;
}
