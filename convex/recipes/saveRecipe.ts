import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const saveRecipe = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    ingredients: v.array(
      v.object({
        name: v.string(),
        quantity: v.string(),
        unit: v.optional(v.string()),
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
    difficulty: v.union(
      v.literal("easy"),
      v.literal("medium"),
      v.literal("hard")
    ),
    cuisineType: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    createdBy: v.id("users"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("recipes", {
      title: args.title,
      description: args.description,
      ingredients: args.ingredients,
      steps: args.steps,
      cookTimeMinutes: args.cookTimeMinutes,
      servings: args.servings,
      difficulty: args.difficulty,
      cuisineType: args.cuisineType,
      imageUrl: args.imageUrl,
      source: "imported",
      sourceUrl: args.sourceUrl,
      createdBy: args.createdBy,
    });
  },
});
