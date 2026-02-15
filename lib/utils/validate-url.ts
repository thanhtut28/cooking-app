const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export function isValidUrl(text: string): boolean {
  return URL_REGEX.test(text.trim());
}
