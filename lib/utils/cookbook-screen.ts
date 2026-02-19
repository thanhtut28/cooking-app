import { getCuisineDisplayName } from "@/lib/utils/cuisine-country";

export type CookbookFilter = "all" | "quick" | "difficulty" | "cuisine" | "cookbook";

function toTitleCase(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

export function getFirstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function getCookbookScreenTitle(filter: string, value?: string): string {
  switch (filter) {
    case "all":
      return "All Recipes";
    case "quick":
      return "Quick Meals";
    case "difficulty":
      return value ? `${toTitleCase(value)} Recipes` : "By Difficulty";
    case "cuisine":
      return value ? `${getCuisineDisplayName(value)} Cuisine` : "By Cuisine";
    case "cookbook":
      return value ?? "Cookbook";
    default:
      return "Recipes";
  }
}

export function parseCookbookFilter(value: string | undefined): CookbookFilter {
  switch (value) {
    case "quick":
    case "difficulty":
    case "cuisine":
    case "cookbook":
      return value;
    case "all":
    default:
      return "all";
  }
}
