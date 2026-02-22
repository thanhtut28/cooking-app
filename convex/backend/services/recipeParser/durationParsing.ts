function toSeconds(amount: number, rawUnit: string): number {
  const unit = rawUnit.toLowerCase();
  if (
    unit === "hour" ||
    unit === "hours" ||
    unit === "hr" ||
    unit === "hrs" ||
    unit === "h"
  ) {
    return amount * 3600;
  }

  if (
    unit === "minute" ||
    unit === "minutes" ||
    unit === "min" ||
    unit === "mins" ||
    unit === "m"
  ) {
    return amount * 60;
  }

  return amount;
}

export function parseDuration(iso: string): number {
  if (!iso) {
    return 30;
  }

  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) {
    return 30;
  }

  const hours = Number.parseInt(match[1] || "0", 10);
  const minutes = Number.parseInt(match[2] || "0", 10);

  return hours * 60 + minutes || 30;
}

export function parseIsoDurationToSeconds(value: string): number | null {
  const normalized = value.trim().toUpperCase();
  if (!normalized) {
    return null;
  }

  const match = normalized.match(
    /^P(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)$/
  );
  if (!match) {
    return null;
  }

  const hours = Number.parseFloat(match[1] ?? "0");
  const minutes = Number.parseFloat(match[2] ?? "0");
  const seconds = Number.parseFloat(match[3] ?? "0");

  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return null;
  }

  return Math.round(totalSeconds);
}

export function extractDurationSecondsFromInstruction(
  instruction: string
): number | undefined {
  const normalized = instruction
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) {
    return undefined;
  }

  const withRangesNormalized = normalized.replace(
    /(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m|seconds?|secs?|sec|s)\b/g,
    (_full, _lowerRaw, upperRaw, unit) => `${upperRaw} ${unit}`
  );

  const durationPattern =
    /(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m|seconds?|secs?|sec|s)\b/g;
  let totalSeconds = 0;

  for (const match of withRangesNormalized.matchAll(durationPattern)) {
    const amount = Number.parseFloat(match[1]);
    if (!Number.isFinite(amount) || amount <= 0) {
      continue;
    }

    totalSeconds += toSeconds(amount, match[2]);
  }

  if (totalSeconds <= 0) {
    return undefined;
  }

  return Math.round(totalSeconds);
}

export function parseStructuredStepDurationSeconds(
  stepRecord: Record<string, unknown>
): number | undefined {
  const durationKeys = [
    "duration",
    "performTime",
    "cookTime",
    "totalTime",
    "prepTime",
  ] as const;

  for (const key of durationKeys) {
    const rawValue = stepRecord[key];
    const candidate =
      typeof rawValue === "string"
        ? rawValue
        : Array.isArray(rawValue) && typeof rawValue[0] === "string"
          ? rawValue[0]
          : null;

    if (!candidate) {
      continue;
    }

    const parsed = parseIsoDurationToSeconds(candidate);
    if (parsed !== null) {
      return parsed;
    }
  }

  return undefined;
}
