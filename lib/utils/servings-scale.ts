interface QuantityParseResult {
  value: number | null;
  wasRange: boolean;
}

const COUNT_LIKE_UNITS = new Set([
  "clove",
  "cloves",
  "piece",
  "pieces",
  "slice",
  "slices",
  "egg",
  "eggs",
  "can",
  "cans",
  "stick",
  "sticks",
  "sprig",
  "sprigs",
  "bunch",
  "bunches",
  "head",
  "heads",
]);

const UNICODE_FRACTIONS: Record<string, string> = {
  "¼": "1/4",
  "½": "1/2",
  "¾": "3/4",
  "⅐": "1/7",
  "⅑": "1/9",
  "⅒": "1/10",
  "⅓": "1/3",
  "⅔": "2/3",
  "⅕": "1/5",
  "⅖": "2/5",
  "⅗": "3/5",
  "⅘": "4/5",
  "⅙": "1/6",
  "⅚": "5/6",
  "⅛": "1/8",
  "⅜": "3/8",
  "⅝": "5/8",
  "⅞": "7/8",
};

function normalizeQuantity(value: string): string {
  let normalized = value.toLowerCase();
  for (const [unicode, ascii] of Object.entries(UNICODE_FRACTIONS)) {
    normalized = normalized.replaceAll(unicode, ` ${ascii} `);
  }

  return normalized
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumberToken(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.includes("/")) {
    const [numeratorRaw, denominatorRaw] = trimmed.split("/");
    const numerator = Number.parseFloat(numeratorRaw);
    const denominator = Number.parseFloat(denominatorRaw);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
      return null;
    }

    return numerator / denominator;
  }

  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseSimpleQuantity(value: string): number | null {
  const mixedFractionMatch = value.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedFractionMatch) {
    const whole = Number.parseFloat(mixedFractionMatch[1]);
    const fraction = parseNumberToken(`${mixedFractionMatch[2]}/${mixedFractionMatch[3]}`);
    if (Number.isFinite(whole) && fraction !== null) {
      return whole + fraction;
    }
  }

  const direct = parseNumberToken(value);
  if (direct !== null) {
    return direct;
  }

  const tokens = value.match(/\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+/g);
  if (!tokens || tokens.length === 0) {
    return null;
  }

  let total = 0;
  let found = false;
  for (const token of tokens) {
    const normalizedToken = token.trim();
    if (!normalizedToken) {
      continue;
    }

    if (normalizedToken.includes(" ")) {
      const [wholeRaw, fractionRaw] = normalizedToken.split(" ");
      const whole = parseNumberToken(wholeRaw);
      const fraction = parseNumberToken(fractionRaw);
      if (whole !== null && fraction !== null) {
        total += whole + fraction;
        found = true;
      }
      continue;
    }

    const tokenValue = parseNumberToken(normalizedToken);
    if (tokenValue === null) {
      continue;
    }
    total += tokenValue;
    found = true;
  }

  return found ? total : null;
}

export function parseQuantityValue(rawQuantity: string | undefined): QuantityParseResult {
  if (!rawQuantity) {
    return { value: null, wasRange: false };
  }

  const normalized = normalizeQuantity(rawQuantity);
  if (!normalized) {
    return { value: null, wasRange: false };
  }

  const rangeMatch = normalized.match(/^(.+?)\s*(?:-|–|to)\s*(.+)$/);
  if (rangeMatch) {
    const lower = parseSimpleQuantity(rangeMatch[1]);
    const upper = parseSimpleQuantity(rangeMatch[2]);
    if (lower !== null && upper !== null) {
      return { value: (lower + upper) / 2, wasRange: true };
    }
  }

  return {
    value: parseSimpleQuantity(normalized),
    wasRange: false,
  };
}

function roundToStep(value: number, step: number): number {
  if (step <= 0) {
    return value;
  }

  return Math.round(value / step) * step;
}

function formatFraction(value: number): string {
  const rounded = roundToStep(value, value < 1 ? 0.125 : 0.25);
  const whole = Math.floor(rounded);
  const fraction = rounded - whole;

  const fractions = [
    { value: 0.125, label: "1/8" },
    { value: 0.25, label: "1/4" },
    { value: 0.333, label: "1/3" },
    { value: 0.375, label: "3/8" },
    { value: 0.5, label: "1/2" },
    { value: 0.625, label: "5/8" },
    { value: 0.667, label: "2/3" },
    { value: 0.75, label: "3/4" },
    { value: 0.875, label: "7/8" },
  ];

  const closest = fractions.reduce(
    (best, candidate) =>
      Math.abs(candidate.value - fraction) < Math.abs(best.value - fraction)
        ? candidate
        : best,
    fractions[0]
  );

  if (Math.abs(fraction) < 0.05) {
    return String(whole);
  }

  if (whole <= 0) {
    return closest.label;
  }

  return `${whole} ${closest.label}`;
}

function formatScaledQuantity(value: number, unit: string | undefined): string {
  const safeValue = Math.max(value, 0);
  const normalizedUnit = unit?.toLowerCase().trim();

  if (normalizedUnit && COUNT_LIKE_UNITS.has(normalizedUnit)) {
    const rounded = roundToStep(safeValue, 0.5);
    if (Number.isInteger(rounded)) {
      return String(rounded);
    }
    return rounded.toFixed(1);
  }

  if (safeValue <= 0.25) {
    return "1/4";
  }

  if (safeValue < 10) {
    return formatFraction(safeValue);
  }

  if (safeValue >= 100) {
    return String(Math.round(safeValue));
  }

  const rounded = Math.round(safeValue * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function getEffectiveServings(
  baseServings: number,
  preferredServings?: number | null
): number {
  if (preferredServings && Number.isFinite(preferredServings) && preferredServings > 0) {
    return Math.round(preferredServings);
  }

  if (Number.isFinite(baseServings) && baseServings > 0) {
    return Math.round(baseServings);
  }

  return 1;
}

export function getScaledQuantityUnitLabel(
  quantity: string,
  unit: string | undefined,
  baseServings: number,
  targetServings: number
): string {
  if (!quantity) {
    return unit ?? "";
  }

  const safeBaseServings = baseServings > 0 ? baseServings : 1;
  const safeTargetServings = targetServings > 0 ? targetServings : safeBaseServings;
  const scale = safeTargetServings / safeBaseServings;

  const parsed = parseQuantityValue(quantity);
  if (parsed.value === null) {
    return [quantity, unit].filter(Boolean).join(" ");
  }

  const scaledQuantity = parsed.value * scale;
  const formattedQuantity = formatScaledQuantity(scaledQuantity, unit);
  return [formattedQuantity, unit].filter(Boolean).join(" ");
}
