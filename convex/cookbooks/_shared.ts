import { ConvexError } from "convex/values";

const MIN_COOKBOOK_NAME_LENGTH = 2;
const MAX_COOKBOOK_NAME_LENGTH = 40;

export function normalizeCookbookName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function normalizeCookbookKey(name: string): string {
  return normalizeCookbookName(name).toLowerCase();
}

export function validateCookbookName(name: string): string {
  const normalized = normalizeCookbookName(name);

  if (normalized.length < MIN_COOKBOOK_NAME_LENGTH) {
    throw new ConvexError({
      code: "INVALID_ARGUMENT",
      message: `Cookbook name must be at least ${MIN_COOKBOOK_NAME_LENGTH} characters.`,
    });
  }

  if (normalized.length > MAX_COOKBOOK_NAME_LENGTH) {
    throw new ConvexError({
      code: "INVALID_ARGUMENT",
      message: `Cookbook name must be ${MAX_COOKBOOK_NAME_LENGTH} characters or fewer.`,
    });
  }

  return normalized;
}
