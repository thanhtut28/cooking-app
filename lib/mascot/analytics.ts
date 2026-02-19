import type { MascotNudge, NudgeAnalyticsSource, NudgeContext } from "@/lib/mascot/types";

type SuppressionReason = "feature_disabled" | "cooldown" | "rate_limited" | "no_context";

export function trackMascotNudgeShown(nudge: MascotNudge, source: NudgeAnalyticsSource): void {
  if (!__DEV__) {
    return;
  }

  console.debug("[mascot_nudge_shown]", {
    id: nudge.id,
    context: nudge.context,
    tone: nudge.tone,
    source,
  });
}

export function trackMascotNudgeInteracted(
  nudge: MascotNudge,
  source: NudgeAnalyticsSource,
): void {
  if (!__DEV__) {
    return;
  }

  console.debug("[mascot_nudge_interacted]", {
    id: nudge.id,
    context: nudge.context,
    source,
  });
}

export function trackMascotNudgeSuppressed(
  context: NudgeContext,
  reason: SuppressionReason,
  source: NudgeAnalyticsSource,
): void {
  if (!__DEV__) {
    return;
  }

  console.debug("[mascot_nudge_suppressed]", {
    context,
    reason,
    source,
  });
}
