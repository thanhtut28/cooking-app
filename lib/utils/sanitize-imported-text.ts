const HTML_ENTITY_MAP: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  quot: "\"",
  apos: "'",
  "#39": "'",
  lt: "<",
  gt: ">",
};

function decodeHtmlEntity(entityBody: string): string | null {
  const normalized = entityBody.toLowerCase();
  const mapped = HTML_ENTITY_MAP[normalized];
  if (mapped !== undefined) {
    return mapped;
  }

  const decimalMatch = normalized.match(/^#(\d+)$/);
  if (decimalMatch) {
    const codePoint = Number.parseInt(decimalMatch[1], 10);
    if (Number.isFinite(codePoint) && codePoint > 0) {
      return String.fromCodePoint(codePoint);
    }
    return null;
  }

  const hexMatch = normalized.match(/^#x([0-9a-f]+)$/i);
  if (hexMatch) {
    const codePoint = Number.parseInt(hexMatch[1], 16);
    if (Number.isFinite(codePoint) && codePoint > 0) {
      return String.fromCodePoint(codePoint);
    }
    return null;
  }

  return null;
}

export function sanitizeImportedText(value: string): string {
  const decodedEntities = value.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);?/gi,
    (fullMatch, entityBody: string) => decodeHtmlEntity(entityBody) ?? fullMatch
  );

  return decodedEntities
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u00a0\u1680\u202f\u205f\u3000]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
