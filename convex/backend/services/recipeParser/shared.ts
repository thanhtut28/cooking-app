import { sanitizeImportedText } from "../../../../lib/utils/sanitize-imported-text";

export function normalizeStepInstruction(instruction: string): string {
  return sanitizeImportedText(instruction)
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

export function toTypeValues(value: unknown): string[] {
  if (typeof value === "string") {
    return [value.toLowerCase()];
  }

  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.toLowerCase());
  }

  return [];
}

export function extractTextValue(value: unknown): string | null {
  if (typeof value === "string") {
    const normalized = normalizeStepInstruction(value);
    return normalized || null;
  }

  if (Array.isArray(value)) {
    const textParts = value
      .map((entry) => extractTextValue(entry))
      .filter((entry): entry is string => entry !== null);

    if (textParts.length === 0) {
      return null;
    }

    return textParts.join("\n");
  }

  const record = asRecord(value);
  if (!record) {
    return null;
  }

  const directText = extractTextValue(record["@value"] ?? record.text ?? record.name);
  if (directText) {
    return directText;
  }

  return null;
}
