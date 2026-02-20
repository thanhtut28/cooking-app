import type { Doc } from "@/convex/_generated/dataModel";

export type GrocerySection = Doc<"grocery_items">["section"];

export const GROCERY_SECTION_ORDER: ReadonlyArray<GrocerySection> = [
  "produce",
  "dairy",
  "meat",
  "seafood",
  "seasoning",
  "bakery",
  "pantry",
  "frozen",
  "uncategorized",
  "other",
];

export const GROCERY_SECTION_LABELS: Record<GrocerySection, string> = {
  produce: "Produce",
  dairy: "Dairy",
  meat: "Meat",
  seafood: "Seafood",
  seasoning: "Seasoning",
  bakery: "Bakery",
  pantry: "Pantry",
  frozen: "Frozen",
  uncategorized: "Uncategorized",
  other: "Uncategorized",
};

export function normalizeGrocerySection(
  section: GrocerySection,
): Exclude<GrocerySection, "other"> {
  if (section === "other") {
    return "uncategorized";
  }
  return section;
}
