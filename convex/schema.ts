import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  users: defineTable({
    authSubject: v.optional(v.string()),
    name: v.string(),
    email: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    timezone: v.optional(v.string()),
    skillLevel: v.union(
      v.literal('beginner'),
      v.literal('intermediate'),
      v.literal('advanced')
    ),
    dietaryRestrictions: v.array(v.string()),
    cuisinePreferences: v.array(v.string()),
    currentMascotId: v.optional(v.id('mascots')),
    xp: v.number(),
    level: v.number(),
    totalRecipesSaved: v.number(),
    totalRecipesCompleted: v.number(),
    lastGamificationAt: v.optional(v.number()),
    onboardingCompleted: v.boolean(),
  })
    .index('by_email', ['email'])
    .index('by_auth_subject', ['authSubject']),

  recipes: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    ingredients: v.array(
      v.object({
        name: v.string(),
        quantity: v.string(),
        unit: v.optional(v.string()),
        normalizedName: v.optional(v.string()),
        iconKey: v.optional(v.string()),
        section: v.optional(
          v.union(
            v.literal('produce'),
            v.literal('dairy'),
            v.literal('meat'),
            v.literal('seafood'),
            v.literal('seasoning'),
            v.literal('pantry'),
            v.literal('frozen'),
            v.literal('bakery'),
            v.literal('uncategorized'),
            v.literal('other')
          )
        ),
        classificationConfidence: v.optional(v.number()),
        classificationSource: v.optional(
          v.union(
            v.literal('exact'),
            v.literal('alias'),
            v.literal('token'),
            v.literal('fallback')
          )
        ),
      })
    ),
    steps: v.array(
      v.object({
        instruction: v.string(),
        durationSeconds: v.optional(v.number()),
      })
    ),
    cookTimeMinutes: v.number(),
    servings: v.number(),
    preferredServings: v.optional(v.number()),
    difficulty: v.union(
      v.literal('easy'),
      v.literal('medium'),
      v.literal('hard')
    ),
    cuisineType: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    nutrition: v.optional(
      v.object({
        basis: v.literal('per_recipe'),
        totals: v.object({
          caloriesKcal: v.number(),
          proteinG: v.number(),
          carbsG: v.number(),
          fatG: v.number(),
          fiberG: v.number(),
          sugarG: v.number(),
          sodiumMg: v.number(),
        }),
        confidence: v.number(),
        confidenceLabel: v.union(
          v.literal('low'),
          v.literal('medium'),
          v.literal('high')
        ),
        estimationSource: v.union(v.literal('heuristic'), v.literal('ai')),
        computedAt: v.number(),
      })
    ),
    importOriginal: v.optional(
      v.object({
        title: v.string(),
        description: v.string(),
        ingredients: v.array(
          v.object({
            name: v.string(),
            quantity: v.string(),
            unit: v.optional(v.string()),
            normalizedName: v.optional(v.string()),
            iconKey: v.optional(v.string()),
            section: v.optional(
              v.union(
                v.literal('produce'),
                v.literal('dairy'),
                v.literal('meat'),
                v.literal('seafood'),
                v.literal('seasoning'),
                v.literal('pantry'),
                v.literal('frozen'),
                v.literal('bakery'),
                v.literal('uncategorized'),
                v.literal('other')
              )
            ),
            classificationConfidence: v.optional(v.number()),
            classificationSource: v.optional(
              v.union(
                v.literal('exact'),
                v.literal('alias'),
                v.literal('token'),
                v.literal('fallback')
              )
            ),
          })
        ),
        steps: v.array(
          v.object({
            instruction: v.string(),
            durationSeconds: v.optional(v.number()),
          })
        ),
      })
    ),
    narrativeContent: v.optional(
      v.object({
        provider: v.union(v.literal('openai'), v.literal('heuristic')),
        generatedAt: v.number(),
        openingLine: v.optional(v.string()),
        completionLine: v.optional(v.string()),
        nutritionNotes: v.array(v.string()),
        stepNarratives: v.array(
          v.object({
            stepIndex: v.number(),
            assistantInstruction: v.optional(v.string()),
            mascotLine: v.optional(v.string()),
            checklistItems: v.optional(
              v.array(
                v.object({
                  id: v.string(),
                  text: v.string(),
                  xpEligible: v.optional(v.boolean()),
                })
              )
            ),
            skillTip: v.optional(v.string()),
          })
        ),
      })
    ),
    enrichment: v.optional(
      v.object({
        provider: v.union(v.literal('openai'), v.literal('heuristic')),
        model: v.optional(v.string()),
        warnings: v.array(v.string()),
      })
    ),
    source: v.union(
      v.literal('ai-generated'),
      v.literal('imported'),
      v.literal('manual')
    ),
    sourceUrl: v.optional(v.string()),
    createdBy: v.id('users'),
    updatedAt: v.optional(v.number()),
  })
    .index('by_user', ['createdBy'])
    .index('by_source', ['source']),

  recipe_import_sessions: defineTable({
    userId: v.id('users'),
    requestId: v.string(),
    url: v.string(),
    overallStatus: v.union(
      v.literal('running'),
      v.literal('completed'),
      v.literal('failed')
    ),
    currentStage: v.optional(
      v.union(
        v.literal('validate_url'),
        v.literal('fetch_html'),
        v.literal('parse_recipe'),
        v.literal('classify_ingredients'),
        v.literal('enrich_narrative'),
        v.literal('finalize')
      )
    ),
    stages: v.array(
      v.object({
        key: v.union(
          v.literal('validate_url'),
          v.literal('fetch_html'),
          v.literal('parse_recipe'),
          v.literal('classify_ingredients'),
          v.literal('enrich_narrative'),
          v.literal('finalize')
        ),
        status: v.union(
          v.literal('pending'),
          v.literal('running'),
          v.literal('completed'),
          v.literal('degraded'),
          v.literal('failed')
        ),
        startedAt: v.optional(v.number()),
        endedAt: v.optional(v.number()),
        message: v.optional(v.string()),
      })
    ),
    degradedWarnings: v.array(v.string()),
    failureMessage: v.optional(v.string()),
    startedAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index('by_user_request', ['userId', 'requestId'])
    .index('by_user_updated', ['userId', 'updatedAt']),

  cookbooks: defineTable({
    name: v.string(),
    normalizedName: v.string(),
    userId: v.id('users'),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_user_name', ['userId', 'normalizedName']),

  cookbook_recipe_links: defineTable({
    userId: v.id('users'),
    cookbookId: v.id('cookbooks'),
    recipeId: v.id('recipes'),
    createdAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_cookbook', ['cookbookId'])
    .index('by_recipe', ['recipeId'])
    .index('by_cookbook_recipe', ['cookbookId', 'recipeId'])
    .index('by_recipe_cookbook', ['recipeId', 'cookbookId'])
    .index('by_user_cookbook', ['userId', 'cookbookId'])
    .index('by_user_recipe', ['userId', 'recipeId'])
    .index('by_user_cookbook_recipe', ['userId', 'cookbookId', 'recipeId']),

  grocery_lists: defineTable({
    name: v.string(),
    normalizedName: v.optional(v.string()),
    userId: v.id('users'),
    isActive: v.boolean(),
    updatedAt: v.optional(v.number()),
  })
    .index('by_user', ['userId'])
    .index('by_user_active', ['userId', 'isActive']),

  grocery_items: defineTable({
    listId: v.id('grocery_lists'),
    name: v.string(),
    normalizedName: v.optional(v.string()),
    quantity: v.string(),
    unit: v.optional(v.string()),
    iconKey: v.optional(v.string()),
    section: v.union(
      v.literal('produce'),
      v.literal('dairy'),
      v.literal('meat'),
      v.literal('seafood'),
      v.literal('seasoning'),
      v.literal('pantry'),
      v.literal('frozen'),
      v.literal('bakery'),
      v.literal('uncategorized'),
      v.literal('other')
    ),
    isChecked: v.boolean(),
    sourceRecipeId: v.optional(v.id('recipes')),
    createdAt: v.optional(v.number()),
    updatedAt: v.optional(v.number()),
  })
    .index('by_list', ['listId'])
    .index('by_list_name', ['listId', 'name'])
    .index('by_list_checked', ['listId', 'isChecked']),

  mascots: defineTable({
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
  }),

  user_mascots: defineTable({
    userId: v.id('users'),
    mascotId: v.id('mascots'),
    earnedAt: v.number(),
    unlockReason: v.union(
      v.literal('default'),
      v.literal('milestone'),
      v.literal('seasonal'),
      v.literal('manual_recalibration')
    ),
    seasonTag: v.optional(v.string()),
  })
    .index('by_user', ['userId'])
    .index('by_user_mascot', ['userId', 'mascotId']),

  gamification_events: defineTable({
    userId: v.id('users'),
    eventType: v.union(
      v.literal('recipe_saved'),
      v.literal('recipe_completed'),
      v.literal('cook_session_completed'),
      v.literal('daily_active'),
      v.literal('step_checklist_completed'),
      v.literal('step_timer_completed')
    ),
    recipeId: v.optional(v.id('recipes')),
    occurredAt: v.number(),
    localDate: v.string(),
    timezone: v.string(),
    idempotencyKey: v.string(),
    metadata: v.optional(
      v.object({
        source: v.optional(v.string()),
        clientEventId: v.optional(v.string()),
        xpDelta: v.optional(v.number()),
      })
    ),
  })
    .index('by_user_time', ['userId', 'occurredAt'])
    .index('by_user_type', ['userId', 'eventType'])
    .index('by_user_recipe_type', ['userId', 'recipeId', 'eventType'])
    .index('by_user_local_date', ['userId', 'localDate'])
    .index('by_idempotency', ['idempotencyKey']),

  user_gamification_stats: defineTable({
    userId: v.id('users'),
    uniqueSavedRecipeCount: v.number(),
    uniqueCompletedRecipeCount: v.number(),
    activeDayCount: v.number(),
    lastActiveDate: v.optional(v.string()),
    lastCompletionDate: v.optional(v.string()),
    monthlyMascotRecalibrateAt: v.optional(v.number()),
    hasMilestoneMascotUnlocked: v.boolean(),
  }).index('by_user', ['userId']),

  streaks: defineTable({
    userId: v.id('users'),
    currentStreak: v.number(),
    longestStreak: v.number(),
    lastCookDate: v.optional(v.string()),
    freezesRemaining: v.number(),
  }).index('by_user', ['userId']),

  achievements: defineTable({
    name: v.string(),
    description: v.string(),
    iconUrl: v.optional(v.string()),
    category: v.string(),
    requirement: v.object({
      type: v.string(),
      threshold: v.number(),
    }),
  }).index('by_name', ['name']),

  user_achievements: defineTable({
    userId: v.id('users'),
    achievementId: v.id('achievements'),
    earnedAt: v.number(),
    claimed: v.boolean(),
  })
    .index('by_user', ['userId'])
    .index('by_user_achievement', ['userId', 'achievementId']),

  cook_sessions: defineTable({
    userId: v.id('users'),
    recipeId: v.id('recipes'),
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    xpEarned: v.number(),
    rating: v.optional(v.number()),
  })
    .index('by_user', ['userId'])
    .index('by_recipe', ['recipeId']),

  active_cooking_timers: defineTable({
    userId: v.id('users'),
    recipeId: v.id('recipes'),
    stepIndex: v.number(),
    timerStatus: v.union(
      v.literal('running'),
      v.literal('paused'),
      v.literal('idle'),
      v.literal('completed')
    ),
    stepDurationSeconds: v.optional(v.number()),
    pausedRemainingSeconds: v.optional(v.number()),
    timerEndAtMs: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_user_recipe', ['userId', 'recipeId']),

  user_skill_progress: defineTable({
    userId: v.id('users'),
    knifeXp: v.number(),
    heatXp: v.number(),
    flavorXp: v.number(),
    knifeLevel: v.number(),
    heatLevel: v.number(),
    flavorLevel: v.number(),
    updatedAt: v.number(),
  }).index('by_user', ['userId']),

  recipe_daily_xp_caps: defineTable({
    userId: v.id('users'),
    recipeId: v.id('recipes'),
    localDate: v.string(),
    microXpAwarded: v.number(),
    updatedAt: v.number(),
  })
    .index('by_user_recipe_date', ['userId', 'recipeId', 'localDate'])
    .index('by_user_date', ['userId', 'localDate']),

  cook_step_receipts: defineTable({
    userId: v.id('users'),
    recipeId: v.id('recipes'),
    clientSessionId: v.string(),
    stepIndex: v.number(),
    checklistItemId: v.string(),
    interactionType: v.union(v.literal('checklist_complete'), v.literal('timer_complete')),
    occurredAt: v.number(),
    localDate: v.string(),
    timezone: v.string(),
    idempotencyKey: v.string(),
    xpAwarded: v.number(),
    flavorDelta: v.number(),
    textureDelta: v.number(),
    skillXpDelta: v.object({
      knife: v.number(),
      heat: v.number(),
      flavor: v.number(),
    }),
  })
    .index('by_idempotency', ['idempotencyKey'])
    .index('by_user_time', ['userId', 'occurredAt'])
    .index('by_user_session_step_item', ['userId', 'clientSessionId', 'stepIndex', 'checklistItemId']),

  subscriptions: defineTable({
    userId: v.id('users'),
    tier: v.union(v.literal('free'), v.literal('premium')),
    status: v.union(
      v.literal('active'),
      v.literal('cancelled'),
      v.literal('expired')
    ),
    platform: v.optional(v.union(v.literal('ios'), v.literal('android'))),
    platformReceipt: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
    aiGenerationsUsedThisWeek: v.number(),
    weekResetAt: v.number(),
  }).index('by_user', ['userId']),
});
