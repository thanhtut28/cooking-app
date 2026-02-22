import type { RecipeStep } from "../../types";
import {
  extractDurationSecondsFromInstruction,
  parseStructuredStepDurationSeconds,
} from "./durationParsing";
import {
  asRecord,
  extractTextValue,
  normalizeStepInstruction,
  toTypeValues,
} from "./shared";

interface RawStepCandidate {
  readonly instruction: string;
  readonly structuredDurationSeconds?: number;
}

const STEP_TEXT_KEYS = ["text", "name", "description"] as const;
const STEP_CHILD_KEYS = [
  "itemListElement",
  "steps",
  "instructions",
  "recipeInstructions",
] as const;

function cleanupStepPrefix(instruction: string): string {
  return normalizeStepInstruction(instruction)
    .replace(/^(?:step\s*)?(?:\(\d{1,3}\)|\d{1,3}[.)])\s*/i, "")
    .replace(/^[-*•●◦▪]+\s*/, "")
    .trim();
}

function splitInstructionText(rawInstruction: string): string[] {
  const normalized = rawInstruction
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[•●◦▪]/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();

  if (!normalized) {
    return [];
  }

  const withNumberBoundaries = normalized.replace(
    /\s+(?=(?:step\s*)?(?:\(\d{1,3}\)|\d{1,3}[.)])\s+)/gi,
    "\n"
  );

  return withNumberBoundaries
    .split(/\n+/)
    .map((chunk) => cleanupStepPrefix(chunk))
    .filter(Boolean);
}

function isHowToStepType(stepRecord: Record<string, unknown>): boolean {
  const types = toTypeValues(stepRecord["@type"]);
  return types.includes("howtostep") || types.includes("howtodirection");
}

function extractInstructionText(stepRecord: Record<string, unknown>): string | null {
  for (const key of STEP_TEXT_KEYS) {
    const value = extractTextValue(stepRecord[key]);
    if (value) {
      return value;
    }
  }

  return null;
}

function extractStepCandidates(
  rawInstructions: unknown,
  inheritedDurationSeconds?: number
): RawStepCandidate[] {
  if (typeof rawInstructions === "string") {
    return splitInstructionText(rawInstructions).map((instruction) => ({
      instruction,
      structuredDurationSeconds: inheritedDurationSeconds,
    }));
  }

  if (Array.isArray(rawInstructions)) {
    return rawInstructions.flatMap((instructionNode) =>
      extractStepCandidates(instructionNode, inheritedDurationSeconds)
    );
  }

  const stepRecord = asRecord(rawInstructions);
  if (!stepRecord) {
    return [];
  }

  const currentDurationSeconds =
    parseStructuredStepDurationSeconds(stepRecord) ?? inheritedDurationSeconds;

  const nestedCandidates = STEP_CHILD_KEYS.flatMap((key) =>
    extractStepCandidates(stepRecord[key], currentDurationSeconds)
  );

  const instruction = extractInstructionText(stepRecord);
  if (!instruction) {
    return nestedCandidates;
  }

  if (nestedCandidates.length > 0 && !isHowToStepType(stepRecord)) {
    return nestedCandidates;
  }

  const ownCandidates = splitInstructionText(instruction).map((candidate) => ({
    instruction: candidate,
    structuredDurationSeconds: currentDurationSeconds,
  }));

  return [...ownCandidates, ...nestedCandidates];
}

function toRecipeStep(
  instruction: string,
  structuredDurationSeconds?: number
): RecipeStep | null {
  const trimmed = normalizeStepInstruction(instruction);
  if (!trimmed) {
    return null;
  }

  const inferredDurationSeconds = extractDurationSecondsFromInstruction(trimmed);
  const durationSeconds = structuredDurationSeconds ?? inferredDurationSeconds;

  if (durationSeconds === undefined) {
    return { instruction: trimmed };
  }

  return {
    instruction: trimmed,
    durationSeconds,
  };
}

function getStepFingerprint(step: RecipeStep): string {
  return normalizeStepInstruction(step.instruction).toLowerCase();
}

export function parseSteps(rawInstructions: unknown): RecipeStep[] {
  const rawCandidates = extractStepCandidates(rawInstructions);
  const dedupedSteps: RecipeStep[] = [];
  const stepIndexByFingerprint = new Map<string, number>();

  for (const candidate of rawCandidates) {
    const step = toRecipeStep(
      candidate.instruction,
      candidate.structuredDurationSeconds
    );
    if (!step) {
      continue;
    }

    const fingerprint = getStepFingerprint(step);
    const existingIndex = stepIndexByFingerprint.get(fingerprint);
    if (existingIndex !== undefined) {
      const existingStep = dedupedSteps[existingIndex];
      if (
        existingStep.durationSeconds === undefined &&
        step.durationSeconds !== undefined
      ) {
        dedupedSteps[existingIndex] = step;
      }
      continue;
    }

    stepIndexByFingerprint.set(fingerprint, dedupedSteps.length);
    dedupedSteps.push(step);
  }

  return dedupedSteps;
}
