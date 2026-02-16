import { Context, Effect, Layer } from "effect";

interface LogFields {
  readonly [key: string]: unknown;
}

export interface AppLogger {
  readonly info: (
    message: string,
    fields?: LogFields
  ) => Effect.Effect<void, never, never>;
  readonly warn: (
    message: string,
    fields?: LogFields
  ) => Effect.Effect<void, never, never>;
  readonly error: (
    message: string,
    fields?: LogFields
  ) => Effect.Effect<void, never, never>;
}

export const AppLogger = Context.GenericTag<AppLogger>("backend/AppLogger");

function writeLog(
  level: "info" | "warn" | "error",
  message: string,
  fields?: LogFields
): Effect.Effect<void, never, never> {
  return Effect.sync(() => {
    const payload = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(fields ?? {}),
    };

    const serialized = JSON.stringify(payload);
    if (level === "error") {
      console.error(serialized);
      return;
    }

    if (level === "warn") {
      console.warn(serialized);
      return;
    }

    console.log(serialized);
  });
}

export const ConsoleLoggerLayer = Layer.succeed(AppLogger, {
  info: (message, fields) => writeLog("info", message, fields),
  warn: (message, fields) => writeLog("warn", message, fields),
  error: (message, fields) => writeLog("error", message, fields),
});
