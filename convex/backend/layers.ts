import { Layer } from "effect";

import type { DatabaseReader, DatabaseWriter } from "../_generated/server";
import { ConsoleLoggerLayer } from "./services/logger";
import { makeCookbookReadRepositoryLayer } from "./services/cookbookReadRepository";
import { IngredientClassifierLive } from "./services/ingredientClassifier";
import { NutritionEstimatorLive } from "./services/nutritionEstimator";
import { RecipeParserLive } from "./services/recipeParser";
import { makeRecipeReadRepositoryLayer } from "./services/recipeReadRepository";
import { makeRecipeWriteRepositoryLayer } from "./services/recipeWriteRepository";
import { UrlFetcherLive } from "./services/urlFetcher";
import { makeUserRepositoryLayer } from "./services/userRepository";

export const recipeImportLayer = Layer.merge(
  Layer.merge(ConsoleLoggerLayer, UrlFetcherLive),
  Layer.merge(RecipeParserLive, IngredientClassifierLive)
);

export function makeRecipeReadLayer(db: DatabaseReader) {
  return Layer.merge(ConsoleLoggerLayer, makeRecipeReadRepositoryLayer(db));
}

export function makeRecipeWriteLayer(db: DatabaseWriter) {
  return Layer.merge(
    Layer.merge(ConsoleLoggerLayer, makeRecipeWriteRepositoryLayer(db)),
    IngredientClassifierLive
  );
}

export function makeRecipeNutritionLayer(db: DatabaseWriter) {
  return Layer.merge(
    Layer.merge(ConsoleLoggerLayer, makeRecipeReadRepositoryLayer(db)),
    Layer.merge(makeRecipeWriteRepositoryLayer(db), NutritionEstimatorLive)
  );
}

export function makeUserLayer(db: DatabaseWriter) {
  return Layer.merge(ConsoleLoggerLayer, makeUserRepositoryLayer(db));
}

export function makeCookbookReadLayer(db: DatabaseReader) {
  return Layer.merge(ConsoleLoggerLayer, makeCookbookReadRepositoryLayer(db));
}
