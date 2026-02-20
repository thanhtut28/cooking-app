export function getDeviceTimezone(): string | undefined {
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timezone || typeof timezone !== "string") {
      return undefined;
    }
    return timezone;
  } catch {
    return undefined;
  }
}
