import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  users: defineTable({
    authSubject: v.optional(v.string()),
    name: v.string(),
    email: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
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
            v.literal('pantry'),
            v.literal('frozen'),
            v.literal('bakery'),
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
    source: v.union(
      v.literal('ai-generated'),
      v.literal('imported'),
      v.literal('manual')
    ),
    sourceUrl: v.optional(v.string()),
    createdBy: v.id('users'),
  })
    .index('by_user', ['createdBy'])
    .index('by_source', ['source']),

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
    userId: v.id('users'),
    isActive: v.boolean(),
  }).index('by_user', ['userId']),

  grocery_items: defineTable({
    listId: v.id('grocery_lists'),
    name: v.string(),
    quantity: v.string(),
    unit: v.optional(v.string()),
    section: v.union(
      v.literal('produce'),
      v.literal('dairy'),
      v.literal('meat'),
      v.literal('pantry'),
      v.literal('frozen'),
      v.literal('bakery'),
      v.literal('other')
    ),
    isChecked: v.boolean(),
    sourceRecipeId: v.optional(v.id('recipes')),
  }).index('by_list', ['listId']),

  mascots: defineTable({
    name: v.string(),
    animal: v.string(),
    personality: v.string(),
    description: v.string(),
    isSeasonal: v.boolean(),
    seasonAvailable: v.optional(v.string()),
    availableFrom: v.optional(v.number()),
    availableUntil: v.optional(v.number()),
  }),

  user_mascots: defineTable({
    userId: v.id('users'),
    mascotId: v.id('mascots'),
    earnedAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_user_mascot', ['userId', 'mascotId']),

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
  }),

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
