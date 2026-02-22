import {
  buildStepEnhancement,
  type StepNarrativeHint,
} from "../../../../lib/gamification/progression";
import {
  formatCookingMethodLabel,
  inferCookingMethod,
} from "../../../../lib/utils/infer-cooking-method";
import type {
  NarrativeChecklistItem,
  NarrativeStepContent,
  NutritionEstimate,
  NutritionTotals,
  ParsedRecipe,
  RecipeNarrativeContent,
} from "../../types";
import { normalizeIngredientTextCanonical } from "../ingredientTextNormalizer";
import {
  stableChecklistItemId,
  toNonEmptyString,
  toPositiveDuration,
} from "./helpers";

function toAiNutritionEstimate(totals: NutritionTotals): NutritionEstimate {
  return {
    basis: "per_recipe",
    totals,
    confidence: 0.73,
    confidenceLabel: "medium",
    estimationSource: "ai",
    computedAt: Date.now(),
  };
}

function buildFallbackMascotLine(
  instruction: string,
  stepIndex: number,
  totalSteps: number,
): string {
  const methodLabel = formatCookingMethodLabel(inferCookingMethod(instruction).method);
  if (stepIndex >= totalSteps - 1) {
    return "Final push. Taste, adjust seasoning, and plate confidently.";
  }
  return `${methodLabel} looks good here. Keep it steady and we move to the next layer.`;
}

function uniqueWarnings(warnings: readonly string[]): string[] {
  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const warning of warnings) {
    const normalized = warning.replace(/\s+/g, " ").trim();
    if (!normalized || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    deduped.push(normalized);
  }
  return deduped;
}

function deriveNutritionNotes(recipe: ParsedRecipe): string[] {
  if (recipe.nutrition) {
    const totals = recipe.nutrition.totals;
    return [
      `Approx. ${totals.caloriesKcal} kcal for the full recipe.`,
      `Macro focus: ${Math.round(totals.proteinG)}g protein, ${Math.round(totals.carbsG)}g carbs, ${Math.round(totals.fatG)}g fat.`,
    ];
  }

  const ingredientCount = recipe.ingredients.length;
  const produceCount = recipe.ingredients.filter(
    (ingredient) => ingredient.section === "produce",
  ).length;
  return [
    `${ingredientCount} ingredients parsed for this dish.`,
    produceCount > 0
      ? `${produceCount} produce ingredients help keep texture and freshness balanced.`
      : "Season in layers and taste near the end for better flavor balance.",
  ];
}

export function buildNarrativeRecipe(
  input: ParsedRecipe,
  options: {
    provider: "openai" | "heuristic";
    model?: string;
    warnings?: string[];
    title?: string;
    description?: string;
    rewrittenSteps?: { instruction?: string; durationSeconds?: number }[];
    stepHints?: StepNarrativeHint[];
    openingLine?: string;
    completionLine?: string;
    nutritionNotes?: string[];
    aiNutritionTotals?: NutritionTotals | null;
  },
): ParsedRecipe {
  const stepHintMap = new Map<number, StepNarrativeHint>();
  for (const hint of options.stepHints ?? []) {
    stepHintMap.set(hint.stepIndex, hint);
  }

  const rewrittenSteps = input.steps.map((baseStep, stepIndex) => {
    const hint = stepHintMap.get(stepIndex);
    const aiStep = options.rewrittenSteps?.[stepIndex];
    const instruction =
      toNonEmptyString(aiStep?.instruction) ??
      toNonEmptyString(hint?.assistantInstruction) ??
      baseStep.instruction;
    const durationSeconds =
      toPositiveDuration(aiStep?.durationSeconds) ?? baseStep.durationSeconds;

    return durationSeconds === undefined
      ? { instruction }
      : {
          instruction,
          durationSeconds,
        };
  });

  const withNutrition =
    input.nutrition ??
    (options.aiNutritionTotals ? toAiNutritionEstimate(options.aiNutritionTotals) : undefined);

  const stepNarratives: NarrativeStepContent[] = rewrittenSteps.map((step, stepIndex) => {
    const hint = stepHintMap.get(stepIndex);
    const enhancement = buildStepEnhancement(step, stepIndex, hint);
    const hintedChecklistItems = hint?.checklistItems;
    const checklistItems: NarrativeChecklistItem[] =
      hintedChecklistItems && hintedChecklistItems.length > 0
        ? hintedChecklistItems.map((item, itemIndex) => ({
            id: item.id ?? stableChecklistItemId(stepIndex, item.text, itemIndex),
            text: item.text,
            xpEligible: item.xpEligible ?? true,
          }))
        : enhancement.checklistItems.map((item) => ({
            id: item.id,
            text: item.text,
            xpEligible: true,
          }));

    return {
      stepIndex,
      assistantInstruction: toNonEmptyString(hint?.assistantInstruction) ?? step.instruction,
      mascotLine:
        toNonEmptyString(hint?.mascotLine) ??
        buildFallbackMascotLine(step.instruction, stepIndex, rewrittenSteps.length),
      checklistItems: checklistItems.length > 0 ? checklistItems : undefined,
      skillTip: toNonEmptyString(hint?.skillTip) ?? enhancement.skillTip,
    };
  });

  const narrativeContent: RecipeNarrativeContent = {
    provider: options.provider,
    generatedAt: Date.now(),
    openingLine:
      toNonEmptyString(options.openingLine) ??
      `Let's cook ${input.title}. I will guide you step by step.`,
    completionLine:
      toNonEmptyString(options.completionLine) ??
      "Beautiful finish. Give it a final taste and serve while warm.",
    nutritionNotes:
      options.nutritionNotes && options.nutritionNotes.length > 0
        ? options.nutritionNotes
        : deriveNutritionNotes({
            ...input,
            steps: rewrittenSteps,
            nutrition: withNutrition,
          }),
    stepNarratives,
  };

  const importOriginal = input.importOriginal
    ? {
        ...input.importOriginal,
        ingredients: input.importOriginal.ingredients.map((ingredient) => ({
          ...ingredient,
          name: normalizeIngredientTextCanonical(ingredient.name) || ingredient.name,
        })),
      }
    : {
        title: input.title,
        description: input.description,
        ingredients: input.ingredients.map((ingredient) => ({
          ...ingredient,
          name: normalizeIngredientTextCanonical(ingredient.name) || ingredient.name,
        })),
        steps: input.steps,
      };

  return {
    ...input,
    title: toNonEmptyString(options.title) ?? input.title,
    description: toNonEmptyString(options.description) ?? input.description,
    steps: rewrittenSteps,
    nutrition: withNutrition,
    importOriginal,
    narrativeContent,
    enrichment: {
      provider: options.provider,
      model: toNonEmptyString(options.model),
      warnings: uniqueWarnings(options.warnings ?? []),
    },
  };
}
