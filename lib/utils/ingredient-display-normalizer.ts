import { sanitizeImportedText } from "./sanitize-imported-text";

const OPENING_BRACKETS = new Set(["(", "[", "{"]);
const BRACKET_PAIRS: Record<string, string> = {
  "(": ")",
  "[": "]",
  "{": "}",
};
const CLOSING_TO_OPENING: Record<string, string> = {
  ")": "(",
  "]": "[",
  "}": "{",
};
const OPTIONAL_CONNECTOR_REGEX = /^(or|and\/or)\s+(.+)$/i;
const NON_REWRITE_MEASUREMENT_REGEX =
  /\b(cups?|tbsp|tsp|tablespoons?|teaspoons?|oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|liters?|cloves?|pieces?|cans?|sticks?|pinch(?:es)?|bunch(?:es)?|sprigs?|slices?|heads?)\b/i;
const NON_REWRITE_PREP_REGEX =
  /\b(chopped|diced|minced|sliced|grated|shredded|crushed|julienned|peeled|trimmed|roughly|finely|coarsely)\b/i;
const NON_REWRITE_CLAUSE_SEPARATOR_REGEX = /[,;:]/;
const OUTSIDE_NOTE_TOKEN_REGEX = /^[A-Za-z]+(?:[\/-][A-Za-z]+)*$/;

function shouldKeepLiteralNote(value: string): boolean {
  return (
    NON_REWRITE_CLAUSE_SEPARATOR_REGEX.test(value) ||
    NON_REWRITE_MEASUREMENT_REGEX.test(value) ||
    NON_REWRITE_PREP_REGEX.test(value) ||
    /\d/.test(value)
  );
}

function isOutsideNoteCandidate(value: string): boolean {
  const tokens = value.split(/\s+/).filter(Boolean);
  if (tokens.length === 0 || tokens.length > 5) {
    return false;
  }

  if (shouldKeepLiteralNote(value)) {
    return false;
  }

  return tokens.every((token) => OUTSIDE_NOTE_TOKEN_REGEX.test(token));
}

function reshapeOptionalNoteToParenthetical(input: string): string {
  const openingCount = (input.match(/\(/g) || []).length;
  const closingCount = (input.match(/\)/g) || []).length;
  if (openingCount !== 1 || closingCount !== 1 || !input.endsWith(")")) {
    return input;
  }

  const match = input.match(/^(.*)\(([^()]*)\)$/);
  if (!match) {
    return input;
  }

  const before = match[1].trim();
  const note = match[2].trim();
  if (!before || !note) {
    return input;
  }

  const connectorMatch = note.match(OPTIONAL_CONNECTOR_REGEX);
  if (!connectorMatch) {
    return input;
  }

  const connector = connectorMatch[1].toLowerCase();
  const insideNote = connectorMatch[2].trim();
  if (!insideNote || shouldKeepLiteralNote(insideNote)) {
    return input;
  }

  const tokens = before.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) {
    return input;
  }

  const maxOutsideTokenCount = Math.min(5, tokens.length - 1);
  for (let outsideTokenCount = 1; outsideTokenCount <= maxOutsideTokenCount; outsideTokenCount += 1) {
    const outsideNote = tokens.slice(-outsideTokenCount).join(" ");
    const base = tokens.slice(0, -outsideTokenCount).join(" ").trim();
    if (!base || !isOutsideNoteCandidate(outsideNote)) {
      continue;
    }

    const rewritten = `${base} (${outsideNote} ${connector} ${insideNote})`
      .replace(/\s+/g, " ")
      .trim();
    if (rewritten.length - input.length > 10) {
      return input;
    }
    return rewritten;
  }

  return input;
}

function stripUnmatchedBrackets(input: string): string {
  const chars = Array.from(input);
  const stack: Array<{ bracket: string; index: number }> = [];
  const removeIndices = new Set<number>();

  chars.forEach((char, index) => {
    if (OPENING_BRACKETS.has(char)) {
      stack.push({ bracket: char, index });
      return;
    }

    const expectedOpening = CLOSING_TO_OPENING[char];
    if (!expectedOpening) {
      return;
    }

    const top = stack[stack.length - 1];
    if (!top || top.bracket !== expectedOpening) {
      removeIndices.add(index);
      return;
    }

    const expectedClosing = BRACKET_PAIRS[top.bracket];
    if (expectedClosing !== char) {
      removeIndices.add(index);
      return;
    }

    stack.pop();
  });

  for (const unmatched of stack) {
    removeIndices.add(unmatched.index);
  }

  return chars.filter((_char, index) => !removeIndices.has(index)).join("");
}

export function normalizeIngredientTextForDisplay(value: string): string {
  let normalized = sanitizeImportedText(value);

  if (!normalized) {
    return "";
  }

  normalized = stripUnmatchedBrackets(normalized);
  normalized = normalized
    .replace(/\s+([,.;:\)\]\}])/g, "$1")
    .replace(/([\(\[\{])\s+/g, "$1")
    .replace(/([,;:])(?=[^\s\)\]\}\.,;:!?])/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();

  normalized = normalized.replace(/[,\.;:]+$/g, "").trim();
  normalized = reshapeOptionalNoteToParenthetical(normalized);

  return normalized;
}
