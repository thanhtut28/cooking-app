export type AchievementMetricType =
  | "streak_days"
  | "unique_completed_recipes"
  | "active_days"
  | "unique_saved_recipes"
  | "bakery_completed_recipes"
  | "unique_cuisines_completed";

export interface AchievementSeed {
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly requirement: {
    readonly type: AchievementMetricType;
    readonly threshold: number;
  };
}

export const XP_REWARDS = {
  recipeSavedFirstTime: 10,
  recipeCompletedFirstTime: 40,
} as const;

export const MASCOT_UNLOCK_RULES = {
  minUniqueCompletedRecipes: 10,
  minActiveDays: 10,
  monthlyRecalibrationWindowMs: 30 * 24 * 60 * 60 * 1000,
} as const;

export const ACHIEVEMENT_SEEDS: readonly AchievementSeed[] = [
  {
    name: "First Flame",
    description: "Complete your first recipe.",
    category: "recipes",
    requirement: { type: "unique_completed_recipes", threshold: 1 },
  },
  {
    name: "Century Chef",
    description: "Complete 100 unique recipes.",
    category: "recipes",
    requirement: { type: "unique_completed_recipes", threshold: 100 },
  },
  {
    name: "Kitchen Legend",
    description: "Complete 1000 unique recipes.",
    category: "recipes",
    requirement: { type: "unique_completed_recipes", threshold: 1000 },
  },
  {
    name: "Unstoppable",
    description: "Reach a 100-day streak.",
    category: "streak",
    requirement: { type: "streak_days", threshold: 100 },
  },
  {
    name: "Ten-Day Rhythm",
    description: "Be active for 10 distinct days.",
    category: "activity",
    requirement: { type: "active_days", threshold: 10 },
  },
  {
    name: "Bakery Scout",
    description: "Complete 10 bakery recipes.",
    category: "exploration",
    requirement: { type: "bakery_completed_recipes", threshold: 10 },
  },
  {
    name: "Cuisine Explorer",
    description: "Complete recipes from 10 cuisines.",
    category: "exploration",
    requirement: { type: "unique_cuisines_completed", threshold: 10 },
  },
];
