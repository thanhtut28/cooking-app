import { defineConfig } from "vitest/config";

const COVERAGE_TARGETS = [
  "convex/backend/errors.ts",
  "convex/backend/auth.ts",
  "convex/backend/relations.ts",
  "convex/backend/singletons.ts",
  "convex/backend/programs/recipes.ts",
  "convex/backend/programs/users.ts",
  "convex/backend/services/urlFetcher.ts",
  "convex/backend/services/nutritionEstimator.ts",
  "convex/backend/services/ingredientClassifier.ts",
  "convex/cookbooks/_shared.ts",
];

export default defineConfig({
  test: {
    environment: "node",
    include: ["convex/**/*.test.ts", "lib/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: COVERAGE_TARGETS,
      thresholds: {
        lines: 80,
      },
    },
  },
});
