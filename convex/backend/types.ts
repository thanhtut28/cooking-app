import type { Id } from "../_generated/dataModel";

export type RecipeDifficulty = "easy" | "medium" | "hard";
export type NutritionConfidenceLabel = "low" | "medium" | "high";
export type NutritionEstimationSource = "heuristic" | "ai";
export type GrocerySection =
  | "produce"
  | "dairy"
  | "meat"
  | "seafood"
  | "seasoning"
  | "pantry"
  | "frozen"
  | "bakery"
  | "uncategorized"
  | "other";
export type IngredientClassificationSource =
  | "exact"
  | "alias"
  | "token"
  | "fallback";

export interface RecipeIngredient {
  readonly name: string;
  readonly quantity: string;
  readonly unit?: string;
  readonly normalizedName?: string;
  readonly iconKey?: string;
  readonly section?: GrocerySection;
  readonly classificationConfidence?: number;
  readonly classificationSource?: IngredientClassificationSource;
}

export interface RecipeStep {
  readonly instruction: string;
  readonly durationSeconds?: number;
}

export interface NutritionTotals {
  readonly caloriesKcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
  readonly fiberG: number;
  readonly sugarG: number;
  readonly sodiumMg: number;
}

export interface NutritionEstimate {
  readonly basis: "per_recipe";
  readonly totals: NutritionTotals;
  readonly confidence: number;
  readonly confidenceLabel: NutritionConfidenceLabel;
  readonly estimationSource: NutritionEstimationSource;
  readonly computedAt: number;
}

export interface NarrativeChecklistItem {
  readonly id: string;
  readonly text: string;
  readonly xpEligible?: boolean;
}

export interface NarrativeStepContent {
  readonly stepIndex: number;
  readonly assistantInstruction?: string;
  readonly mascotLine?: string;
  readonly checklistItems?: Array<NarrativeChecklistItem>;
  readonly skillTip?: string;
}

export interface RecipeNarrativeContent {
  readonly provider: "openai" | "heuristic";
  readonly generatedAt: number;
  readonly openingLine?: string;
  readonly completionLine?: string;
  readonly nutritionNotes: Array<string>;
  readonly stepNarratives: Array<NarrativeStepContent>;
}

export interface RecipeImportOriginal {
  readonly title: string;
  readonly description: string;
  readonly ingredients: Array<RecipeIngredient>;
  readonly steps: Array<RecipeStep>;
}

export interface RecipeEnrichmentSummary {
  readonly provider: "openai" | "heuristic";
  readonly model?: string;
  readonly warnings: Array<string>;
}

export type RecipeImportStageKey =
  | "validate_url"
  | "fetch_html"
  | "parse_recipe"
  | "classify_ingredients"
  | "enrich_narrative"
  | "finalize";

export type RecipeImportStageStatus =
  | "pending"
  | "running"
  | "completed"
  | "degraded"
  | "failed";

export type RecipeImportOverallStatus = "running" | "completed" | "failed";

export interface RecipeImportStageProgress {
  readonly key: RecipeImportStageKey;
  readonly status: RecipeImportStageStatus;
  readonly startedAt?: number;
  readonly endedAt?: number;
  readonly message?: string;
}

export interface RecipeImportSessionProgress {
  readonly userId: Id<"users">;
  readonly requestId: string;
  readonly url: string;
  readonly overallStatus: RecipeImportOverallStatus;
  readonly currentStage?: RecipeImportStageKey;
  readonly stages: Array<RecipeImportStageProgress>;
  readonly degradedWarnings: Array<string>;
  readonly failureMessage?: string;
  readonly startedAt: number;
  readonly updatedAt: number;
  readonly completedAt?: number;
}

export interface RecipeImportStageUpdate {
  readonly stage: RecipeImportStageKey;
  readonly status: Exclude<RecipeImportStageStatus, "pending">;
  readonly message?: string;
}

export interface ParsedRecipe {
  readonly title: string;
  readonly description: string;
  readonly ingredients: Array<RecipeIngredient>;
  readonly steps: Array<RecipeStep>;
  readonly cookTimeMinutes: number;
  readonly servings: number;
  readonly preferredServings?: number;
  readonly difficulty: RecipeDifficulty;
  readonly cuisineType?: string;
  readonly imageUrl?: string;
  readonly nutrition?: NutritionEstimate;
  readonly sourceUrl: string;
  readonly importOriginal?: RecipeImportOriginal;
  readonly narrativeContent?: RecipeNarrativeContent;
  readonly enrichment?: RecipeEnrichmentSummary;
}

export interface SaveRecipeInput {
  readonly title: string;
  readonly description?: string;
  readonly ingredients: Array<RecipeIngredient>;
  readonly steps: Array<RecipeStep>;
  readonly cookTimeMinutes: number;
  readonly servings: number;
  readonly preferredServings?: number;
  readonly difficulty: RecipeDifficulty;
  readonly cuisineType?: string;
  readonly imageUrl?: string;
  readonly nutrition?: NutritionEstimate;
  readonly sourceUrl?: string;
  readonly importOriginal?: RecipeImportOriginal;
  readonly narrativeContent?: RecipeNarrativeContent;
  readonly enrichment?: RecipeEnrichmentSummary;
}
