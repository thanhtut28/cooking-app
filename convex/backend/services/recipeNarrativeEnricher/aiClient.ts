import { createOpenAI, type OpenAILanguageModelChatOptions } from "@ai-sdk/openai";
import { Output, generateText } from "ai";
import { z } from "zod";

import { resolvePassOutputTokens, resolveRepairOutputTokens } from "./config";
import { toOpenAiNarrativeError } from "./errors";
import { toNonEmptyString } from "./helpers";
import { OpenAiNarrativeError } from "./mode";
import type { AiRequestMode } from "./mode";

function extractFirstJsonObject(rawText: string): string | null {
  const withoutFences = rawText
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = withoutFences.indexOf("{");
  if (start < 0) {
    return null;
  }

  let depth = 0;
  let inString = false;
  let escaping = false;

  for (let index = start; index < withoutFences.length; index += 1) {
    const char = withoutFences[index];

    if (inString) {
      if (escaping) {
        escaping = false;
        continue;
      }
      if (char === "\\") {
        escaping = true;
        continue;
      }
      if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === "{") {
      depth += 1;
      continue;
    }

    if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return withoutFences.slice(start, index + 1);
      }
    }
  }

  return null;
}

export async function requestOpenAiStructuredPass<TObject>(options: {
  apiKey: string;
  model: string;
  timeoutMs: number;
  mode: AiRequestMode;
  pass: "required" | "optional";
  systemPrompt: string;
  promptPayload: Record<string, unknown>;
  schema: z.ZodType<TObject>;
  redactedPreviewChars?: number;
}): Promise<{ model: string; output: TObject }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs);
  const openai = createOpenAI({ apiKey: options.apiKey });

  try {
    const result = await generateText({
      model: openai.chat(options.model),
      system: options.systemPrompt,
      prompt: JSON.stringify(options.promptPayload),
      output: Output.object<TObject>({ schema: options.schema }),
      temperature: options.mode === "compact_retry" ? 0.25 : 0.35,
      maxOutputTokens: resolvePassOutputTokens(options.pass, options.mode),
      abortSignal: controller.signal,
      providerOptions: {
        openai: {
          strictJsonSchema: true,
        } satisfies OpenAILanguageModelChatOptions,
      },
    });

    return {
      model: toNonEmptyString(result.response.modelId) ?? options.model,
      output: result.output,
    };
  } catch (cause) {
    throw toOpenAiNarrativeError(cause, options.timeoutMs, options.redactedPreviewChars);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function requestOpenAiRepairPass<TObject>(options: {
  apiKey: string;
  model: string;
  timeoutMs: number;
  pass: "required" | "optional";
  mode: AiRequestMode;
  systemPrompt: string;
  promptPayload: Record<string, unknown>;
  schema: z.ZodType<TObject>;
  redactedPreviewChars?: number;
}): Promise<{ model: string; output: TObject }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs);
  const openai = createOpenAI({ apiKey: options.apiKey });

  try {
    const result = await generateText({
      model: openai.chat(options.model),
      system: [
        options.systemPrompt,
        "Structured output failed previously.",
        "Return exactly one minified JSON object and nothing else.",
        "No markdown fences, no prose, no comments.",
      ].join("\n"),
      prompt: JSON.stringify({
        ...options.promptPayload,
        repair: {
          reason: "previous_structured_output_failed",
          returnMode: "strict_json_only",
          pass: options.pass,
          mode: options.mode,
        },
      }),
      temperature: 0.2,
      maxOutputTokens: resolveRepairOutputTokens(),
      abortSignal: controller.signal,
      providerOptions: {
        openai: {
          strictJsonSchema: false,
        } satisfies OpenAILanguageModelChatOptions,
      },
    });

    const jsonCandidate = extractFirstJsonObject(result.text ?? "");
    if (!jsonCandidate) {
      throw new OpenAiNarrativeError(
        "invalid_json",
        "Repair pass did not produce a JSON object.",
        false,
        {
          sdkErrorName: "RepairJsonParse",
          responseModelId: toNonEmptyString(result.response.modelId) ?? options.model,
          outputPreview: toNonEmptyString(result.text)?.slice(0, options.redactedPreviewChars ?? 160),
          inputTokens: result.usage?.inputTokens,
          outputTokens: result.usage?.outputTokens,
          totalTokens: result.usage?.totalTokens,
        },
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonCandidate);
    } catch (cause) {
      throw new OpenAiNarrativeError(
        "invalid_json",
        `Repair pass returned malformed JSON: ${toNonEmptyString(String(cause)) ?? "unknown"}`,
        false,
        {
          sdkErrorName: "RepairJsonParse",
          responseModelId: toNonEmptyString(result.response.modelId) ?? options.model,
          outputPreview: jsonCandidate.slice(0, options.redactedPreviewChars ?? 160),
          inputTokens: result.usage?.inputTokens,
          outputTokens: result.usage?.outputTokens,
          totalTokens: result.usage?.totalTokens,
        },
      );
    }

    const parsed = options.schema.safeParse(parsedJson);
    if (!parsed.success) {
      throw new OpenAiNarrativeError(
        "schema_mismatch",
        `Repair pass JSON did not satisfy schema: ${parsed.error.issues[0]?.message ?? "unknown schema issue"}`,
        false,
        {
          sdkErrorName: "RepairSchemaValidation",
          responseModelId: toNonEmptyString(result.response.modelId) ?? options.model,
          outputPreview: jsonCandidate.slice(0, options.redactedPreviewChars ?? 160),
          inputTokens: result.usage?.inputTokens,
          outputTokens: result.usage?.outputTokens,
          totalTokens: result.usage?.totalTokens,
        },
      );
    }

    return {
      model: toNonEmptyString(result.response.modelId) ?? options.model,
      output: parsed.data,
    };
  } catch (cause) {
    throw toOpenAiNarrativeError(cause, options.timeoutMs, options.redactedPreviewChars);
  } finally {
    clearTimeout(timeoutId);
  }
}
