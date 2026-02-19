import { Effect, Layer } from "effect";

import type { Id, TableNames } from "../_generated/dataModel";
import { AppLogger } from "../backend/services/logger";

interface LogCall {
  readonly level: "info" | "warn" | "error";
  readonly message: string;
  readonly fields?: Record<string, unknown>;
}

export function asId<Table extends TableNames>(value: string): Id<Table> {
  return value as Id<Table>;
}

export function createMockLogger() {
  const calls: Array<LogCall> = [];

  const logger = {
    info: (message: string, fields?: Record<string, unknown>) =>
      Effect.sync(() => {
        calls.push({ level: "info", message, fields });
      }),
    warn: (message: string, fields?: Record<string, unknown>) =>
      Effect.sync(() => {
        calls.push({ level: "warn", message, fields });
      }),
    error: (message: string, fields?: Record<string, unknown>) =>
      Effect.sync(() => {
        calls.push({ level: "error", message, fields });
      }),
  };

  return {
    calls,
    layer: Layer.succeed(AppLogger, logger),
  };
}
