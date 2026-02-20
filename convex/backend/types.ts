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
}
