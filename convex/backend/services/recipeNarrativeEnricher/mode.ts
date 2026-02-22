export type AiRequestMode = "rich" | "compact_retry";

export const AI_ATTEMPT_MODES: readonly AiRequestMode[] = ["rich", "compact_retry"];

export interface OpenAiModelConfig {
  readonly primary: string;
  readonly retry: string;
}

export type OpenAiFailureKind =
  | "timeout_abort"
  | "openai_http_error"
  | "no_output"
  | "invalid_json"
  | "schema_mismatch"
  | "provider_refusal"
  | "unknown_error";

export interface OpenAiNarrativeErrorDiagnostics {
  sdkErrorName?: string;
  finishReason?: string;
  statusCode?: number;
  providerCode?: string;
  responseModelId?: string;
  outputPreview?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  causeName?: string;
  causeMessage?: string;
}

export class OpenAiNarrativeError extends Error {
  readonly _tag = "OpenAiNarrativeError";

  constructor(
    readonly kind: OpenAiFailureKind,
    message: string,
    readonly retriable: boolean,
    readonly diagnostics?: OpenAiNarrativeErrorDiagnostics
  ) {
    super(message);
    this.name = "OpenAiNarrativeError";
  }
}
