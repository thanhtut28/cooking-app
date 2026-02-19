import { v } from "convex/values";

export const recipeDifficultyValidator = v.union(
  v.literal("easy"),
  v.literal("medium"),
  v.literal("hard")
);

export const recipeSourceValidator = v.union(
  v.literal("ai-generated"),
  v.literal("imported"),
  v.literal("manual")
);

export const nutritionConfidenceLabelValidator = v.union(
  v.literal("low"),
  v.literal("medium"),
  v.literal("high")
);

export const nutritionEstimationSourceValidator = v.union(
  v.literal("heuristic"),
  v.literal("ai")
);

export const grocerySectionValidator = v.union(
  v.literal("produce"),
  v.literal("dairy"),
  v.literal("meat"),
  v.literal("pantry"),
  v.literal("frozen"),
  v.literal("bakery"),
  v.literal("other")
);

export const ingredientClassificationSourceValidator = v.union(
  v.literal("exact"),
  v.literal("alias"),
  v.literal("token"),
  v.literal("fallback")
);

export const recipeIngredientValidator = v.object({
  name: v.string(),
  quantity: v.string(),
  unit: v.optional(v.string()),
  normalizedName: v.optional(v.string()),
  iconKey: v.optional(v.string()),
  section: v.optional(grocerySectionValidator),
  classificationConfidence: v.optional(v.number()),
  classificationSource: v.optional(ingredientClassificationSourceValidator),
});

export const recipeStepValidator = v.object({
  instruction: v.string(),
  durationSeconds: v.optional(v.number()),
});

export const nutritionTotalsValidator = v.object({
  caloriesKcal: v.number(),
  proteinG: v.number(),
  carbsG: v.number(),
  fatG: v.number(),
  fiberG: v.number(),
  sugarG: v.number(),
  sodiumMg: v.number(),
});

export const nutritionEstimateValidator = v.object({
  basis: v.literal("per_recipe"),
  totals: nutritionTotalsValidator,
  confidence: v.number(),
  confidenceLabel: nutritionConfidenceLabelValidator,
  estimationSource: nutritionEstimationSourceValidator,
  computedAt: v.number(),
});

export const saveRecipeArgs = {
  title: v.string(),
  description: v.optional(v.string()),
  ingredients: v.array(recipeIngredientValidator),
  steps: v.array(recipeStepValidator),
  cookTimeMinutes: v.number(),
  servings: v.number(),
  preferredServings: v.optional(v.number()),
  difficulty: recipeDifficultyValidator,
  cuisineType: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  nutrition: v.optional(nutritionEstimateValidator),
  sourceUrl: v.optional(v.string()),
};

export const parsedRecipeValidator = v.object({
  title: v.string(),
  description: v.string(),
  ingredients: v.array(recipeIngredientValidator),
  steps: v.array(recipeStepValidator),
  cookTimeMinutes: v.number(),
  servings: v.number(),
  preferredServings: v.optional(v.number()),
  difficulty: recipeDifficultyValidator,
  cuisineType: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  nutrition: v.optional(nutritionEstimateValidator),
  sourceUrl: v.string(),
});

export const recipeDocumentValidator = v.object({
  _id: v.id("recipes"),
  _creationTime: v.number(),
  title: v.string(),
  description: v.optional(v.string()),
  ingredients: v.array(recipeIngredientValidator),
  steps: v.array(recipeStepValidator),
  cookTimeMinutes: v.number(),
  servings: v.number(),
  preferredServings: v.optional(v.number()),
  difficulty: recipeDifficultyValidator,
  cuisineType: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  nutrition: v.optional(nutritionEstimateValidator),
  source: recipeSourceValidator,
  sourceUrl: v.optional(v.string()),
  createdBy: v.id("users"),
});

export const recipeDocumentOrNullValidator = v.union(
  recipeDocumentValidator,
  v.null()
);

export const updateRecipePreferredServingsArgs = {
  recipeId: v.id("recipes"),
  preferredServings: v.number(),
};

export const cookbookDocumentValidator = v.object({
  _id: v.id("cookbooks"),
  _creationTime: v.number(),
  name: v.string(),
  normalizedName: v.string(),
  userId: v.id("users"),
  createdAt: v.number(),
  updatedAt: v.number(),
});

export const cookbookSummaryValidator = v.object({
  _id: v.id("cookbooks"),
  _creationTime: v.number(),
  name: v.string(),
  normalizedName: v.string(),
  userId: v.id("users"),
  recipeCount: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
});

export const cookbookRecipeLinkDocumentValidator = v.object({
  _id: v.id("cookbook_recipe_links"),
  _creationTime: v.number(),
  userId: v.id("users"),
  cookbookId: v.id("cookbooks"),
  recipeId: v.id("recipes"),
  createdAt: v.number(),
});

export const groceryListDocumentValidator = v.object({
  _id: v.id("grocery_lists"),
  _creationTime: v.number(),
  name: v.string(),
  userId: v.id("users"),
  isActive: v.boolean(),
});

export const groceryItemDocumentValidator = v.object({
  _id: v.id("grocery_items"),
  _creationTime: v.number(),
  listId: v.id("grocery_lists"),
  name: v.string(),
  quantity: v.string(),
  unit: v.optional(v.string()),
  section: grocerySectionValidator,
  isChecked: v.boolean(),
  sourceRecipeId: v.optional(v.id("recipes")),
});

export const cookingTimerStatusValidator = v.union(
  v.literal("running"),
  v.literal("paused"),
  v.literal("idle"),
  v.literal("completed")
);

export const activeCookingTimerDocumentValidator = v.object({
  _id: v.id("active_cooking_timers"),
  _creationTime: v.number(),
  userId: v.id("users"),
  recipeId: v.id("recipes"),
  stepIndex: v.number(),
  timerStatus: cookingTimerStatusValidator,
  stepDurationSeconds: v.optional(v.number()),
  pausedRemainingSeconds: v.optional(v.number()),
  timerEndAtMs: v.optional(v.number()),
  updatedAt: v.number(),
});

export const activeCookingTimerDocumentOrNullValidator = v.union(
  activeCookingTimerDocumentValidator,
  v.null()
);

export const mascotDocumentValidator = v.object({
  _id: v.id("mascots"),
  _creationTime: v.number(),
  name: v.string(),
  animal: v.string(),
  personality: v.string(),
  description: v.string(),
  isSeasonal: v.boolean(),
  seasonAvailable: v.optional(v.string()),
  availableFrom: v.optional(v.number()),
  availableUntil: v.optional(v.number()),
});

export const userMascotDocumentValidator = v.object({
  _id: v.id("user_mascots"),
  _creationTime: v.number(),
  userId: v.id("users"),
  mascotId: v.id("mascots"),
  earnedAt: v.number(),
});

export const streakDocumentValidator = v.object({
  _id: v.id("streaks"),
  _creationTime: v.number(),
  userId: v.id("users"),
  currentStreak: v.number(),
  longestStreak: v.number(),
  lastCookDate: v.optional(v.string()),
  freezesRemaining: v.number(),
});

export const streakDocumentOrNullValidator = v.union(streakDocumentValidator, v.null());

export const achievementRequirementValidator = v.object({
  type: v.string(),
  threshold: v.number(),
});

export const achievementDocumentValidator = v.object({
  _id: v.id("achievements"),
  _creationTime: v.number(),
  name: v.string(),
  description: v.string(),
  iconUrl: v.optional(v.string()),
  category: v.string(),
  requirement: achievementRequirementValidator,
});

export const userAchievementDocumentValidator = v.object({
  _id: v.id("user_achievements"),
  _creationTime: v.number(),
  userId: v.id("users"),
  achievementId: v.id("achievements"),
  earnedAt: v.number(),
  claimed: v.boolean(),
});

export const cookSessionDocumentValidator = v.object({
  _id: v.id("cook_sessions"),
  _creationTime: v.number(),
  userId: v.id("users"),
  recipeId: v.id("recipes"),
  startedAt: v.number(),
  completedAt: v.optional(v.number()),
  xpEarned: v.number(),
  rating: v.optional(v.number()),
});

export const subscriptionTierValidator = v.union(
  v.literal("free"),
  v.literal("premium")
);

export const subscriptionStatusValidator = v.union(
  v.literal("active"),
  v.literal("cancelled"),
  v.literal("expired")
);

export const subscriptionPlatformValidator = v.union(
  v.literal("ios"),
  v.literal("android")
);

export const subscriptionDocumentValidator = v.object({
  _id: v.id("subscriptions"),
  _creationTime: v.number(),
  userId: v.id("users"),
  tier: subscriptionTierValidator,
  status: subscriptionStatusValidator,
  platform: v.optional(subscriptionPlatformValidator),
  platformReceipt: v.optional(v.string()),
  expiresAt: v.optional(v.number()),
  aiGenerationsUsedThisWeek: v.number(),
  weekResetAt: v.number(),
});

export const subscriptionDocumentOrNullValidator = v.union(
  subscriptionDocumentValidator,
  v.null()
);

export const userDocumentValidator = v.object({
  _id: v.id("users"),
  _creationTime: v.number(),
  authSubject: v.optional(v.string()),
  name: v.string(),
  email: v.optional(v.string()),
  avatarUrl: v.optional(v.string()),
  skillLevel: v.union(
    v.literal("beginner"),
    v.literal("intermediate"),
    v.literal("advanced")
  ),
  dietaryRestrictions: v.array(v.string()),
  cuisinePreferences: v.array(v.string()),
  currentMascotId: v.optional(v.id("mascots")),
  xp: v.number(),
  level: v.number(),
  onboardingCompleted: v.boolean(),
});

export const userDocumentOrNullValidator = v.union(userDocumentValidator, v.null());
