import { sanitizeImportedText } from "../../../lib/utils/sanitize-imported-text";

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

export function normalizeIngredientTextCanonical(value: string): string {
  let normalized = sanitizeImportedText(value);

  if (!normalized) {
    return "";
  }

  normalized = normalized
    .replace(/\(+/g, "(")
    .replace(/\)+/g, ")")
    .replace(/\[+/g, "[")
    .replace(/\]+/g, "]")
    .replace(/\{+/g, "{")
    .replace(/\}+/g, "}")
    .replace(/([\(\[\{])\s*[,;:.]+\s*/g, "$1")
    .replace(/\s+([,.;:\)\]\}])/g, "$1")
    .replace(/([\(\[\{])\s+/g, "$1")
    .replace(/([,;:])(?=[^\s\)\]\}\.,;:!?])/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();

  normalized = stripUnmatchedBrackets(normalized)
    .replace(/\(\s*\)|\[\s*\]|\{\s*\}/g, " ")
    .replace(/[,\.;:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return normalized;
}
