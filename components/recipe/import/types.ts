export interface ParsedRecipeIngredient {
   name: string;
   quantity: string;
   unit?: string;
   normalizedName?: string;
   iconKey?: string;
   section?:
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
   classificationConfidence?: number;
   classificationSource?: "exact" | "alias" | "token" | "fallback";
}

export interface ParsedRecipeStep {
   instruction: string;
   durationSeconds?: number;
}

export interface ParsedRecipeNarrativeChecklistItem {
   id: string;
   text: string;
   xpEligible?: boolean;
}

export interface ParsedRecipeNarrativeStep {
   stepIndex: number;
   assistantInstruction?: string;
   mascotLine?: string;
   checklistItems?: ParsedRecipeNarrativeChecklistItem[];
   skillTip?: string;
}

export interface ParsedRecipeNarrativeContent {
   provider: "openai" | "heuristic";
   generatedAt: number;
   openingLine?: string;
   completionLine?: string;
   nutritionNotes: string[];
   stepNarratives: ParsedRecipeNarrativeStep[];
}

export interface ParsedRecipeImportOriginal {
   title: string;
   description: string;
   ingredients: ParsedRecipeIngredient[];
   steps: ParsedRecipeStep[];
}

export interface ParsedRecipeEnrichmentSummary {
   provider: "openai" | "heuristic";
   model?: string;
   warnings: string[];
}

export interface ParsedRecipe {
   title: string;
   description: string;
   ingredients: ParsedRecipeIngredient[];
   steps: ParsedRecipeStep[];
   cookTimeMinutes: number;
   servings: number;
   preferredServings?: number;
   difficulty: "easy" | "medium" | "hard";
   cuisineType?: string;
   imageUrl?: string;
   nutrition?: {
      basis: "per_recipe";
      totals: {
         caloriesKcal: number;
         proteinG: number;
         carbsG: number;
         fatG: number;
         fiberG: number;
         sugarG: number;
         sodiumMg: number;
      };
      confidence: number;
      confidenceLabel: "low" | "medium" | "high";
      estimationSource: "heuristic" | "ai";
      computedAt: number;
   };
   sourceUrl: string;
   importOriginal?: ParsedRecipeImportOriginal;
   narrativeContent?: ParsedRecipeNarrativeContent;
   enrichment?: ParsedRecipeEnrichmentSummary;
}

export type ImportScreenState = "browser" | "loading" | "error" | "preview";

export type ImportStageKey =
   | "validate_url"
   | "fetch_html"
   | "parse_recipe"
   | "classify_ingredients"
   | "enrich_narrative"
   | "finalize";

export type ImportStageStatus = "pending" | "running" | "completed" | "degraded" | "failed";

export interface ImportStageProgress {
   key: ImportStageKey;
   status: ImportStageStatus;
   startedAt?: number;
   endedAt?: number;
   message?: string;
}

export interface ImportSessionProgress {
   requestId: string;
   url: string;
   overallStatus: "running" | "completed" | "failed";
   currentStage?: ImportStageKey;
   stages: ImportStageProgress[];
   degradedWarnings: string[];
   failureMessage?: string;
   startedAt: number;
   updatedAt: number;
   completedAt?: number;
}

export const IMPORT_STAGE_ORDER: ImportStageKey[] = [
   "validate_url",
   "fetch_html",
   "parse_recipe",
   "classify_ingredients",
   "enrich_narrative",
   "finalize",
];

export const IMPORT_STAGE_LABELS: Record<ImportStageKey, string> = {
   validate_url: "Validate URL",
   fetch_html: "Fetch recipe page",
   parse_recipe: "Parse ingredients and steps",
   classify_ingredients: "Classify ingredients",
   enrich_narrative: "Generate narrative guidance",
   finalize: "Finalize import",
};
