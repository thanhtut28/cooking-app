export type NudgeContext =
  | "recipe_opened"
  | "ingredients_review"
  | "step_start"
  | "step_complete"
  | "timer_running"
  | "timer_done"
  | "streak_milestone"
  | "error_recovery"
  | "servings_adjusted"
  | "idle_prompt";

export type NudgeTone = "encourage" | "celebrate" | "hint" | "reassure";

export type NudgeMotionPreset = "gentle_bounce" | "pop_celebrate" | "wiggle_hint" | "soft_fade";

export type NudgeHapticPreset = "selection" | "success" | "warning" | "none";

export type NudgeAnalyticsSource =
  | "hero_card"
  | "step_path"
  | "ingredients"
  | "servings"
  | "error"
  | "manual";

export type MascotNudge = {
  id: string;
  context: NudgeContext;
  tone: NudgeTone;
  message: string;
  motionPreset: NudgeMotionPreset;
  hapticPreset: NudgeHapticPreset;
  cooldownMs: number;
  priority: number;
};

export type MascotStateSnapshot = {
  recipeTitle: string;
  totalIngredients: number;
  checkedIngredientCount: number;
  baseServings: number;
  currentServings: number;
  totalSteps: number;
  hasDurationSteps: boolean;
  hasNutritionError: boolean;
  hasServingError: boolean;
};

export type NudgeTemplate = {
  context: NudgeContext;
  tone: NudgeTone;
  motionPreset: NudgeMotionPreset;
  hapticPreset: NudgeHapticPreset;
  cooldownMs: number;
  priority: number;
  messages: readonly string[];
};
