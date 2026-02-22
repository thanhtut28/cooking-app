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
  v.literal("seafood"),
  v.literal("seasoning"),
  v.literal("pantry"),
  v.literal("frozen"),
  v.literal("bakery"),
  v.literal("uncategorized"),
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

export const narrativeChecklistItemValidator = v.object({
  id: v.string(),
  text: v.string(),
  xpEligible: v.optional(v.boolean()),
});

export const narrativeStepContentValidator = v.object({
  stepIndex: v.number(),
  assistantInstruction: v.optional(v.string()),
  mascotLine: v.optional(v.string()),
  checklistItems: v.optional(v.array(narrativeChecklistItemValidator)),
  skillTip: v.optional(v.string()),
});

export const recipeNarrativeContentValidator = v.object({
  provider: v.union(v.literal("openai"), v.literal("heuristic")),
  generatedAt: v.number(),
  openingLine: v.optional(v.string()),
  completionLine: v.optional(v.string()),
  nutritionNotes: v.array(v.string()),
  stepNarratives: v.array(narrativeStepContentValidator),
});

export const recipeImportOriginalValidator = v.object({
  title: v.string(),
  description: v.string(),
  ingredients: v.array(recipeIngredientValidator),
  steps: v.array(recipeStepValidator),
});

export const recipeEnrichmentSummaryValidator = v.object({
  provider: v.union(v.literal("openai"), v.literal("heuristic")),
  model: v.optional(v.string()),
  warnings: v.array(v.string()),
});

export const recipeImportStageKeyValidator = v.union(
  v.literal("validate_url"),
  v.literal("fetch_html"),
  v.literal("parse_recipe"),
  v.literal("classify_ingredients"),
  v.literal("enrich_narrative"),
  v.literal("finalize")
);

export const recipeImportStageStatusValidator = v.union(
  v.literal("pending"),
  v.literal("running"),
  v.literal("completed"),
  v.literal("degraded"),
  v.literal("failed")
);

export const recipeImportOverallStatusValidator = v.union(
  v.literal("running"),
  v.literal("completed"),
  v.literal("failed")
);

export const recipeImportStageProgressValidator = v.object({
  key: recipeImportStageKeyValidator,
  status: recipeImportStageStatusValidator,
  startedAt: v.optional(v.number()),
  endedAt: v.optional(v.number()),
  message: v.optional(v.string()),
});

export const recipeImportSessionProgressValidator = v.object({
  userId: v.id("users"),
  requestId: v.string(),
  url: v.string(),
  overallStatus: recipeImportOverallStatusValidator,
  currentStage: v.optional(recipeImportStageKeyValidator),
  stages: v.array(recipeImportStageProgressValidator),
  degradedWarnings: v.array(v.string()),
  failureMessage: v.optional(v.string()),
  startedAt: v.number(),
  updatedAt: v.number(),
  completedAt: v.optional(v.number()),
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
  importOriginal: v.optional(recipeImportOriginalValidator),
  narrativeContent: v.optional(recipeNarrativeContentValidator),
  enrichment: v.optional(recipeEnrichmentSummaryValidator),
  clientTimezone: v.optional(v.string()),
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
  importOriginal: v.optional(recipeImportOriginalValidator),
  narrativeContent: v.optional(recipeNarrativeContentValidator),
  enrichment: v.optional(recipeEnrichmentSummaryValidator),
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
  importOriginal: v.optional(recipeImportOriginalValidator),
  narrativeContent: v.optional(recipeNarrativeContentValidator),
  enrichment: v.optional(recipeEnrichmentSummaryValidator),
  source: recipeSourceValidator,
  sourceUrl: v.optional(v.string()),
  createdBy: v.id("users"),
  updatedAt: v.optional(v.number()),
});

export const recipeDocumentOrNullValidator = v.union(
  recipeDocumentValidator,
  v.null()
);

export const updateRecipePreferredServingsArgs = {
  recipeId: v.id("recipes"),
  preferredServings: v.number(),
  clientUpdatedAt: v.optional(v.number()),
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
  normalizedName: v.optional(v.string()),
  userId: v.id("users"),
  isActive: v.boolean(),
  updatedAt: v.optional(v.number()),
});

export const groceryItemDocumentValidator = v.object({
  _id: v.id("grocery_items"),
  _creationTime: v.number(),
  listId: v.id("grocery_lists"),
  name: v.string(),
  normalizedName: v.optional(v.string()),
  quantity: v.string(),
  unit: v.optional(v.string()),
  iconKey: v.optional(v.string()),
  section: grocerySectionValidator,
  isChecked: v.boolean(),
  sourceRecipeId: v.optional(v.id("recipes")),
  createdAt: v.optional(v.number()),
  updatedAt: v.optional(v.number()),
});

export const groceryListSummaryValidator = v.object({
  _id: v.id("grocery_lists"),
  _creationTime: v.number(),
  name: v.string(),
  normalizedName: v.optional(v.string()),
  userId: v.id("users"),
  isActive: v.boolean(),
  updatedAt: v.optional(v.number()),
  itemCount: v.number(),
});

export const ingredientCatalogSuggestionValidator = v.object({
  canonicalName: v.string(),
  iconKey: v.string(),
  section: grocerySectionValidator,
  aliases: v.array(v.string()),
  matchSource: v.union(
    v.literal("canonical_prefix"),
    v.literal("canonical_substring"),
    v.literal("alias_prefix"),
    v.literal("alias_substring"),
    v.literal("token_prefix")
  ),
  matchText: v.string(),
});

export const ingredientCatalogEntryValidator = v.object({
  canonicalName: v.string(),
  iconKey: v.string(),
  section: grocerySectionValidator,
  aliases: v.array(v.string()),
  keywords: v.array(v.string()),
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

export const offlineSnapshotValidator = v.object({
  recipes: v.array(recipeDocumentValidator),
  cookbooks: v.array(cookbookDocumentValidator),
  cookbookRecipeLinks: v.array(cookbookRecipeLinkDocumentValidator),
  groceryLists: v.array(groceryListDocumentValidator),
  groceryItems: v.array(groceryItemDocumentValidator),
  ingredientCatalog: v.array(ingredientCatalogEntryValidator),
  activeCookingTimers: v.array(activeCookingTimerDocumentValidator),
  pulledAt: v.number(),
});

export const mascotDocumentValidator = v.object({
  _id: v.id("mascots"),
  _creationTime: v.number(),
  name: v.string(),
  animal: v.string(),
  personality: v.string(),
  description: v.string(),
  isSeasonal: v.boolean(),
  seasonTag: v.optional(v.string()),
  seasonAvailable: v.optional(v.string()),
  availableFrom: v.optional(v.number()),
  availableUntil: v.optional(v.number()),
  isRecalibrationEligible: v.boolean(),
});

export const userMascotDocumentValidator = v.object({
  _id: v.id("user_mascots"),
  _creationTime: v.number(),
  userId: v.id("users"),
  mascotId: v.id("mascots"),
  earnedAt: v.number(),
  unlockReason: v.union(
    v.literal("default"),
    v.literal("milestone"),
    v.literal("seasonal"),
    v.literal("manual_recalibration")
  ),
  seasonTag: v.optional(v.string()),
});

export const gamificationEventTypeValidator = v.union(
  v.literal("recipe_saved"),
  v.literal("recipe_completed"),
  v.literal("cook_session_completed"),
  v.literal("daily_active"),
  v.literal("step_checklist_completed"),
  v.literal("step_timer_completed")
);

export const gamificationEventMetadataValidator = v.object({
  source: v.optional(v.string()),
  clientEventId: v.optional(v.string()),
  xpDelta: v.optional(v.number()),
});

export const gamificationEventDocumentValidator = v.object({
  _id: v.id("gamification_events"),
  _creationTime: v.number(),
  userId: v.id("users"),
  eventType: gamificationEventTypeValidator,
  recipeId: v.optional(v.id("recipes")),
  occurredAt: v.number(),
  localDate: v.string(),
  timezone: v.string(),
  idempotencyKey: v.string(),
  metadata: v.optional(gamificationEventMetadataValidator),
});

export const userGamificationStatsDocumentValidator = v.object({
  _id: v.id("user_gamification_stats"),
  _creationTime: v.number(),
  userId: v.id("users"),
  uniqueSavedRecipeCount: v.number(),
  uniqueCompletedRecipeCount: v.number(),
  activeDayCount: v.number(),
  lastActiveDate: v.optional(v.string()),
  lastCompletionDate: v.optional(v.string()),
  monthlyMascotRecalibrateAt: v.optional(v.number()),
  hasMilestoneMascotUnlocked: v.boolean(),
});

export const userGamificationStatsDocumentOrNullValidator = v.union(
  userGamificationStatsDocumentValidator,
  v.null()
);

export const gamificationProcessingResultValidator = v.object({
  accepted: v.boolean(),
  eventType: v.union(v.literal("recipe_saved"), v.literal("cook_session_completed")),
  xpDelta: v.number(),
  totalXp: v.number(),
  level: v.number(),
  leveledUp: v.boolean(),
  streakCurrent: v.number(),
  streakLongest: v.number(),
  activeDayRecorded: v.boolean(),
  uniqueSavedRecipeCount: v.number(),
  uniqueCompletedRecipeCount: v.number(),
  activeDayCount: v.number(),
  unlockedAchievementIds: v.array(v.id("achievements")),
  unlockedAchievementNames: v.array(v.string()),
  mascotUnlocked: v.boolean(),
  unlockedMascotId: v.union(v.id("mascots"), v.null()),
  localDate: v.string(),
  timezone: v.string(),
});

export const gamificationProfileSummaryValidator = v.object({
  xp: v.number(),
  level: v.number(),
  levelTitle: v.string(),
  nextLevelXp: v.number(),
  currentStreak: v.number(),
  longestStreak: v.number(),
  activeDayCount: v.number(),
  uniqueSavedRecipeCount: v.number(),
  uniqueCompletedRecipeCount: v.number(),
  totalRecipesSaved: v.number(),
  totalRecipesCompleted: v.number(),
  knifeLevel: v.number(),
  heatLevel: v.number(),
  flavorLevel: v.number(),
  knifeXp: v.number(),
  heatXp: v.number(),
  flavorXp: v.number(),
  hasMilestoneMascotUnlocked: v.boolean(),
  lastActiveDate: v.optional(v.string()),
  lastCompletionDate: v.optional(v.string()),
  timezone: v.optional(v.string()),
});

export const skillXpDeltaValidator = v.object({
  knife: v.number(),
  heat: v.number(),
  flavor: v.number(),
});

export const skillLevelSnapshotValidator = v.object({
  knife: v.number(),
  heat: v.number(),
  flavor: v.number(),
});

export const stepInteractionTypeValidator = v.union(
  v.literal("checklist_complete"),
  v.literal("timer_complete")
);

export const stepInteractionResultValidator = v.object({
  accepted: v.boolean(),
  xpDelta: v.number(),
  totalXp: v.number(),
  level: v.number(),
  levelTitle: v.string(),
  leveledUp: v.boolean(),
  skillXpDelta: skillXpDeltaValidator,
  skillLevels: skillLevelSnapshotValidator,
  skillLevelUps: v.array(v.string()),
  flavorDelta: v.number(),
  textureDelta: v.number(),
  guardApplied: v.optional(v.string()),
  localDate: v.string(),
  timezone: v.string(),
});

export const checklistItemValidator = v.object({
  id: v.string(),
  text: v.string(),
});

export const stepEnhancementValidator = v.object({
  stepType: v.union(v.literal("timer"), v.literal("checklist"), v.literal("narrative")),
  checklistItems: v.array(checklistItemValidator),
  skillTip: v.optional(v.string()),
  primarySkill: v.union(v.literal("knife"), v.literal("heat"), v.literal("flavor")),
  skillWeights: skillXpDeltaValidator,
  flavorWeight: v.number(),
  textureWeight: v.number(),
});

export const stepEnhancementListValidator = v.array(stepEnhancementValidator);

export const achievementProgressItemValidator = v.object({
  achievementId: v.id("achievements"),
  name: v.string(),
  description: v.string(),
  category: v.string(),
  requirementType: v.string(),
  threshold: v.number(),
  progress: v.number(),
  unlocked: v.boolean(),
  earnedAt: v.optional(v.number()),
  claimed: v.optional(v.boolean()),
});

export const achievementProgressListValidator = v.array(achievementProgressItemValidator);

export const mascotRecalibrationResultValidator = v.object({
  currentMascotId: v.id("mascots"),
  nextAvailableAt: v.number(),
  grantedOwnership: v.boolean(),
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
  timezone: v.optional(v.string()),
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
  totalRecipesSaved: v.number(),
  totalRecipesCompleted: v.number(),
  lastGamificationAt: v.optional(v.number()),
  onboardingCompleted: v.boolean(),
});

export const userDocumentOrNullValidator = v.union(userDocumentValidator, v.null());
