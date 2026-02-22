import { APICallError, NoObjectGeneratedError, NoOutputGeneratedError } from "ai";

import { formatUnknownCause } from "../../errors";
import { toNonEmptyString } from "./helpers";
import {
  OpenAiNarrativeError,
  type OpenAiNarrativeErrorDiagnostics,
} from "./mode";

const DEFAULT_PREVIEW_CHARS = 160;

function toRedactedPreview(
  value: string | undefined,
  maxChars: number,
): string | undefined {
  const normalized = value?.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return undefined;
  }

  if (normalized.length <= maxChars) {
    return normalized;
  }

  return `${normalized.slice(0, Math.max(0, maxChars - 3)).trimEnd()}...`;
}

function isRetriableInvalidJsonMessage(message: string, finishReason?: string): boolean {
  const normalizedMessage = message.toLowerCase();

  if (finishReason?.toLowerCase() === "length") {
    return true;
  }

  return (
    normalizedMessage.includes("unterminated string") ||
    normalizedMessage.includes("unexpected end") ||
    normalizedMessage.includes("end of json input") ||
    normalizedMessage.includes("expected ',' or '}'") ||
    normalizedMessage.includes("expected double-quoted property name") ||
    normalizedMessage.includes("bad control character") ||
    normalizedMessage.includes("bad escaped character") ||
    normalizedMessage.includes("invalid escape") ||
    normalizedMessage.includes("unexpected token") ||
    normalizedMessage.includes("truncated") ||
    normalizedMessage.includes("eof") ||
    normalizedMessage.includes("no object generated") ||
    normalizedMessage.includes("could not parse") ||
    normalizedMessage.includes("schema") ||
    normalizedMessage.includes("validation")
  );
}

function isAbortLikeError(cause: unknown, message: string): boolean {
  if (
    typeof DOMException !== "undefined" &&
    cause instanceof DOMException &&
    cause.name === "AbortError"
  ) {
    return true;
  }
  if (cause instanceof Error && cause.name === "AbortError") {
    return true;
  }

  const normalizedMessage = message.toLowerCase();
  return (
    normalizedMessage.includes("aborted") ||
    normalizedMessage.includes("aborterror") ||
    normalizedMessage.includes("timeout") ||
    normalizedMessage.includes("timed out")
  );
}

function isRefusalLikeError(message: string, finishReason?: string): boolean {
  const normalized = message.toLowerCase();
  const normalizedFinishReason = finishReason?.toLowerCase();

  if (
    normalizedFinishReason === "content-filter" ||
    normalizedFinishReason === "blocked" ||
    normalizedFinishReason === "safety"
  ) {
    return true;
  }

  return (
    normalized.includes("refusal") ||
    normalized.includes("refused") ||
    normalized.includes("safety") ||
    normalized.includes("policy") ||
    normalized.includes("content filter") ||
    normalized.includes("blocked")
  );
}

function maybeDiagnosticsFromUsage(value: unknown): {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
} {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }

  const record = value as Record<string, unknown>;
  const inputTokens =
    typeof record.inputTokens === "number" && Number.isFinite(record.inputTokens)
      ? record.inputTokens
      : undefined;
  const outputTokens =
    typeof record.outputTokens === "number" && Number.isFinite(record.outputTokens)
      ? record.outputTokens
      : undefined;
  const totalTokens =
    typeof record.totalTokens === "number" && Number.isFinite(record.totalTokens)
      ? record.totalTokens
      : undefined;

  return {
    inputTokens,
    outputTokens,
    totalTokens,
  };
}

function buildBaseDiagnostics(
  cause: unknown,
  previewChars: number,
): OpenAiNarrativeErrorDiagnostics {
  const diagnostics: OpenAiNarrativeErrorDiagnostics = {};
  if (cause instanceof Error) {
    diagnostics.sdkErrorName = cause.name;
  }

  const causeRecord =
    typeof cause === "object" && cause !== null && !Array.isArray(cause)
      ? (cause as Record<string, unknown>)
      : null;

  if (causeRecord) {
    const nestedCause = causeRecord.cause;
    if (nestedCause instanceof Error) {
      diagnostics.causeName = nestedCause.name;
      diagnostics.causeMessage = toNonEmptyString(nestedCause.message);
    } else if (nestedCause !== undefined) {
      diagnostics.causeMessage = toNonEmptyString(formatUnknownCause(nestedCause));
    }

    const outputPreview = toRedactedPreview(
      typeof causeRecord.text === "string" ? causeRecord.text : undefined,
      previewChars,
    );
    if (outputPreview) {
      diagnostics.outputPreview = outputPreview;
    }

    if (typeof causeRecord.statusCode === "number" && Number.isFinite(causeRecord.statusCode)) {
      diagnostics.statusCode = causeRecord.statusCode;
    }

    const providerCode =
      toNonEmptyString(causeRecord.code) ??
      toNonEmptyString(causeRecord.errorCode) ??
      toNonEmptyString(causeRecord.type);
    if (providerCode) {
      diagnostics.providerCode = providerCode;
    }

    const finishReason =
      toNonEmptyString(causeRecord.finishReason) ??
      toNonEmptyString(
        typeof causeRecord.response === "object" && causeRecord.response !== null
          ? (causeRecord.response as Record<string, unknown>).finishReason
          : undefined,
      );
    if (finishReason) {
      diagnostics.finishReason = finishReason;
    }

    const responseModelId = toNonEmptyString(
      typeof causeRecord.response === "object" && causeRecord.response !== null
        ? (causeRecord.response as Record<string, unknown>).modelId
        : undefined,
    );
    if (responseModelId) {
      diagnostics.responseModelId = responseModelId;
    }

    const usageSnapshot = maybeDiagnosticsFromUsage(causeRecord.usage);
    if (usageSnapshot.inputTokens !== undefined) {
      diagnostics.inputTokens = usageSnapshot.inputTokens;
    }
    if (usageSnapshot.outputTokens !== undefined) {
      diagnostics.outputTokens = usageSnapshot.outputTokens;
    }
    if (usageSnapshot.totalTokens !== undefined) {
      diagnostics.totalTokens = usageSnapshot.totalTokens;
    }
  }

  return diagnostics;
}

function diagnosticsForNoObjectGenerated(
  cause: NoObjectGeneratedError,
  previewChars: number,
): OpenAiNarrativeErrorDiagnostics {
  const diagnostics = buildBaseDiagnostics(cause, previewChars);
  const usageSnapshot = maybeDiagnosticsFromUsage(cause.usage);

  if (cause.finishReason) {
    diagnostics.finishReason = cause.finishReason;
  }
  if (usageSnapshot.inputTokens !== undefined) {
    diagnostics.inputTokens = usageSnapshot.inputTokens;
  }
  if (usageSnapshot.outputTokens !== undefined) {
    diagnostics.outputTokens = usageSnapshot.outputTokens;
  }
  if (usageSnapshot.totalTokens !== undefined) {
    diagnostics.totalTokens = usageSnapshot.totalTokens;
  }

  const responseModelId = toNonEmptyString(cause.response?.modelId);
  if (responseModelId) {
    diagnostics.responseModelId = responseModelId;
  }

  const outputPreview = toRedactedPreview(toNonEmptyString(cause.text), previewChars);
  if (outputPreview) {
    diagnostics.outputPreview = outputPreview;
  }

  return diagnostics;
}

export function toOpenAiNarrativeError(
  cause: unknown,
  timeoutMs: number,
  previewChars = DEFAULT_PREVIEW_CHARS,
): OpenAiNarrativeError {
  if (cause instanceof OpenAiNarrativeError) {
    return cause;
  }

  const message = formatUnknownCause(cause);
  const diagnostics = buildBaseDiagnostics(cause, previewChars);

  if (isAbortLikeError(cause, message)) {
    return new OpenAiNarrativeError(
      "timeout_abort",
      `Request timed out after ${timeoutMs}ms.`,
      true,
      diagnostics,
    );
  }

  if (NoOutputGeneratedError.isInstance(cause)) {
    const causeMessage = toNonEmptyString(formatUnknownCause(cause.cause));
    const combinedMessage = [cause.message, causeMessage]
      .filter((value): value is string => typeof value === "string" && value.length > 0)
      .join(" | ");

    if (isRefusalLikeError(combinedMessage)) {
      return new OpenAiNarrativeError(
        "provider_refusal",
        `OpenAI did not return output due to policy/safety constraints: ${combinedMessage || cause.message}`,
        false,
        diagnostics,
      );
    }

    return new OpenAiNarrativeError(
      "no_output",
      `OpenAI returned no output: ${combinedMessage || cause.message}`,
      true,
      diagnostics,
    );
  }

  if (NoObjectGeneratedError.isInstance(cause)) {
    const finishReason = cause.finishReason;
    const causeMessage = formatUnknownCause(cause.cause);
    const textMessage = toNonEmptyString(cause.text);
    const combinedMessage = [cause.message, causeMessage, textMessage]
      .filter((value): value is string => typeof value === "string" && value.length > 0)
      .join(" | ");

    const noObjectDiagnostics = diagnosticsForNoObjectGenerated(cause, previewChars);

    if (isRefusalLikeError(combinedMessage, finishReason)) {
      return new OpenAiNarrativeError(
        "provider_refusal",
        `OpenAI refused structured output: ${combinedMessage || cause.message}`,
        false,
        noObjectDiagnostics,
      );
    }

    if (combinedMessage.toLowerCase().includes("schema")) {
      return new OpenAiNarrativeError(
        "schema_mismatch",
        `OpenAI structured output did not satisfy schema: ${combinedMessage || cause.message}`,
        true,
        noObjectDiagnostics,
      );
    }

    return new OpenAiNarrativeError(
      "invalid_json",
      `OpenAI structured output could not be generated: ${combinedMessage || cause.message}`,
      isRetriableInvalidJsonMessage(combinedMessage || cause.message, finishReason),
      noObjectDiagnostics,
    );
  }

  if (APICallError.isInstance(cause)) {
    const statusCode = cause.statusCode;
    const retriable =
      cause.isRetryable ||
      (Number.isFinite(statusCode) &&
        (statusCode === 429 || (statusCode !== undefined && statusCode >= 500)));

    if (isRefusalLikeError(cause.message)) {
      return new OpenAiNarrativeError(
        "provider_refusal",
        `OpenAI request rejected by policy/safety controls (${statusCode ?? "unknown"}): ${cause.message}`,
        false,
        {
          ...diagnostics,
          statusCode,
        },
      );
    }

    return new OpenAiNarrativeError(
      "openai_http_error",
      `OpenAI request failed (${statusCode ?? "unknown"}): ${cause.message}`,
      retriable,
      {
        ...diagnostics,
        statusCode,
      },
    );
  }

  const normalizedMessage = message.toLowerCase();
  if (normalizedMessage.includes("no output generated")) {
    return new OpenAiNarrativeError("no_output", message, true, diagnostics);
  }

  if (isRefusalLikeError(message)) {
    return new OpenAiNarrativeError("provider_refusal", message, false, diagnostics);
  }

  if (normalizedMessage.includes("schema") || normalizedMessage.includes("validation")) {
    return new OpenAiNarrativeError("schema_mismatch", message, true, diagnostics);
  }

  if (normalizedMessage.includes("json")) {
    return new OpenAiNarrativeError(
      "invalid_json",
      message,
      isRetriableInvalidJsonMessage(message),
      diagnostics,
    );
  }

  const retriable =
    normalizedMessage.includes("fetch failed") ||
    normalizedMessage.includes("network") ||
    normalizedMessage.includes("socket") ||
    normalizedMessage.includes("econn");

  return new OpenAiNarrativeError("unknown_error", message, retriable, diagnostics);
}
