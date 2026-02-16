import { Effect, Layer } from "effect";

export function runBackendEffect<A, E, R>(
  program: Effect.Effect<A, E, R>,
  layer: Layer.Layer<R>,
  mapError: (error: E) => string
): Promise<A> {
  return Effect.runPromise(
    program.pipe(
      Effect.provide(layer),
      Effect.mapError((error) => new Error(mapError(error)))
    )
  );
}
