import { Context, Effect, Layer } from "effect";

import { InvalidUrlError, UrlFetchError, formatUnknownCause } from "../errors";

export interface UrlFetcher {
  readonly fetchHtml: (
    url: string
  ) => Effect.Effect<string, InvalidUrlError | UrlFetchError, never>;
}

export const UrlFetcher = Context.GenericTag<UrlFetcher>("backend/UrlFetcher");

export const UrlFetcherLive = Layer.succeed(UrlFetcher, {
  fetchHtml: (url) =>
    Effect.gen(function* () {
      const validatedUrl = yield* Effect.try({
        try: () => new URL(url.trim()).toString(),
        catch: () => new InvalidUrlError({ url }),
      });

      const response = yield* Effect.tryPromise({
        try: () =>
          fetch(validatedUrl, {
            headers: {
              "User-Agent":
                "Mozilla/5.0 (compatible; SousChefBot/1.0; +https://souschef.app)",
              Accept: "text/html",
            },
          }),
        catch: (cause) =>
          new UrlFetchError({
            url: validatedUrl,
            reason: formatUnknownCause(cause),
          }),
      });

      if (!response.ok) {
        return yield* new UrlFetchError({
          url: validatedUrl,
          reason: `HTTP ${response.status}`,
        });
      }

      return yield* Effect.tryPromise({
        try: () => response.text(),
        catch: (cause) =>
          new UrlFetchError({
            url: validatedUrl,
            reason: formatUnknownCause(cause),
          }),
      });
    }),
});
