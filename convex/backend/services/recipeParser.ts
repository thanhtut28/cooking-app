import { Context, Effect, Layer } from "effect";
import * as cheerio from "cheerio";

import { RecipeParseError } from "../errors";
import type { ParsedRecipe } from "../types";
import { parseFromHeuristics } from "./recipeParser/heuristicParsing";
import { parseFromJsonLd } from "./recipeParser/jsonLdParsing";

export interface RecipeParser {
  readonly parseFromHtml: (
    html: string,
    sourceUrl: string
  ) => Effect.Effect<ParsedRecipe, RecipeParseError, never>;
}

export const RecipeParser = Context.GenericTag<RecipeParser>("backend/RecipeParser");

export const RecipeParserLive = Layer.succeed(RecipeParser, {
  parseFromHtml: (html, sourceUrl) =>
    Effect.gen(function* () {
      const $ = cheerio.load(html);
      const parsed = parseFromJsonLd($) || parseFromHeuristics($);

      if (!parsed) {
        return yield* new RecipeParseError({
          reason: "No structured recipe content found",
        });
      }

      return {
        ...parsed,
        sourceUrl,
      } satisfies ParsedRecipe;
    }),
});
