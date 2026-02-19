function parseBooleanFlag(rawValue: string | undefined, fallback: boolean): boolean {
  if (!rawValue) {
    return fallback;
  }

  const normalized = rawValue.trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
}

function parseIntegerFlag(rawValue: string | undefined, fallback: number): number {
  if (!rawValue) {
    return fallback;
  }

  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

export const mascotNudgesEnabled = parseBooleanFlag(
  process.env.EXPO_PUBLIC_MASCOT_NUDGES_ENABLED,
  true,
);

export const mascotCooldownMs = parseIntegerFlag(
  process.env.EXPO_PUBLIC_MASCOT_NUDGE_COOLDOWN_MS,
  12000,
);

export const mascotMaxPerMinute = parseIntegerFlag(
  process.env.EXPO_PUBLIC_MASCOT_MAX_PER_MINUTE,
  6,
);
