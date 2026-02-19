import { Effect } from "effect";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UrlFetcher, UrlFetcherLive } from "./urlFetcher";

function runFetch(url: string) {
  return Effect.runPromise(
    Effect.flatMap(UrlFetcher, (service) => service.fetchHtml(url)).pipe(
      Effect.either,
      Effect.provide(UrlFetcherLive)
    )
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("UrlFetcherLive", () => {
  it("returns InvalidUrlError for malformed URLs", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await runFetch("not-a-valid-url");

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left._tag).toBe("InvalidUrlError");
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns UrlFetchError when network request throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("timeout");
      })
    );

    const result = await runFetch("https://example.com");

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left._tag).toBe("UrlFetchError");
      if (result.left._tag !== "UrlFetchError") {
        throw new Error(`Expected UrlFetchError, received ${result.left._tag}`);
      }
      expect(result.left.reason).toBe("timeout");
    }
  });

  it("returns UrlFetchError for non-OK HTTP responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 404,
        text: vi.fn(async () => ""),
      }))
    );

    const result = await runFetch("https://example.com/missing");

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left._tag).toBe("UrlFetchError");
      if (result.left._tag !== "UrlFetchError") {
        throw new Error(`Expected UrlFetchError, received ${result.left._tag}`);
      }
      expect(result.left.reason).toBe("HTTP 404");
    }
  });

  it("returns UrlFetchError when reading response body fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        text: vi.fn(async () => {
          throw new Error("body read failed");
        }),
      }))
    );

    const result = await runFetch("https://example.com/body-error");

    expect(result._tag).toBe("Left");
    if (result._tag === "Left") {
      expect(result.left._tag).toBe("UrlFetchError");
      if (result.left._tag !== "UrlFetchError") {
        throw new Error(`Expected UrlFetchError, received ${result.left._tag}`);
      }
      expect(result.left.reason).toBe("body read failed");
    }
  });

  it("returns HTML text for successful requests", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      text: vi.fn(async () => "<html>ok</html>"),
    }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await runFetch("  https://example.com/recipe  ");

    expect(result._tag).toBe("Right");
    if (result._tag === "Right") {
      expect(result.right).toBe("<html>ok</html>");
    }
    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.com/recipe",
      expect.objectContaining({
        headers: expect.objectContaining({
          Accept: "text/html",
        }),
      })
    );
  });
});
