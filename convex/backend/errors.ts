import { Data } from "effect";

export class InvalidUrlError extends Data.TaggedError("InvalidUrlError")<{
  readonly url: string;
}> {}

export class UrlFetchError extends Data.TaggedError("UrlFetchError")<{
  readonly url: string;
  readonly reason: string;
}> {}

export class RecipeParseError extends Data.TaggedError("RecipeParseError")<{
  readonly reason: string;
}> {}

export class RepositoryError extends Data.TaggedError("RepositoryError")<{
  readonly operation: string;
  readonly reason: string;
}> {}

export type BackendError =
  | InvalidUrlError
  | UrlFetchError
  | RecipeParseError
  | RepositoryError;

export function backendErrorToMessage(error: BackendError): string {
  switch (error._tag) {
    case "InvalidUrlError":
      return "Please provide a valid URL";
    case "UrlFetchError":
      return "Unable to reach this URL";
    case "RecipeParseError":
      return "Could not find a recipe on this page";
    case "RepositoryError": {
      if (error.operation === "recipes.saveImported") {
        return "Failed to save recipe";
      }
      if (
        error.operation === "recipes.updatePreferredServings" ||
        error.operation === "recipes.patchPreferredServings"
      ) {
        return "Unable to update servings";
      }
      if (
        error.operation === "recipes.ensureNutrition" ||
        error.operation === "recipes.patchNutrition"
      ) {
        return "Unable to calculate nutrition";
      }
      return "Unable to load data";
    }
  }
}

export function formatUnknownCause(cause: unknown): string {
  if (cause instanceof Error) {
    return cause.message;
  }
  if (typeof cause === "string") {
    return cause;
  }
  try {
    return JSON.stringify(cause);
  } catch {
    return "Unknown cause";
  }
}
