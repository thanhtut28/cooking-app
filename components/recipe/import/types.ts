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

export interface ParsedRecipe {
   title: string;
   description: string;
   ingredients: ParsedRecipeIngredient[];
   steps: { instruction: string; durationSeconds?: number }[];
   cookTimeMinutes: number;
   servings: number;
   difficulty: "easy" | "medium" | "hard";
   cuisineType?: string;
   imageUrl?: string;
   sourceUrl: string;
}

export type ImportScreenState = "browser" | "loading" | "error" | "preview";

export const IMPORT_LOADING_MESSAGES = [
   "Scanning the recipe...",
   "Reading ingredients...",
   "Organizing the steps...",
   "Almost there!",
] as const;
