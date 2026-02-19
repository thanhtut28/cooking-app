export function shouldShowNudge(
  lastShownAt: number | null | undefined,
  cooldownMs: number,
  now: number = Date.now(),
): boolean {
  if (!lastShownAt) {
    return true;
  }

  return now - lastShownAt >= cooldownMs;
}

export function appendRecentNudgeIds(
  current: readonly string[],
  nextId: string,
  maxSize: number = 8,
): string[] {
  const updated = [...current.filter(id => id !== nextId), nextId];
  if (updated.length <= maxSize) {
    return updated;
  }

  return updated.slice(updated.length - maxSize);
}
