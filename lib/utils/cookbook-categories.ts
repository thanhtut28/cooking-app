import { colors } from "@/constants/colors";
import type { Doc } from "@/convex/_generated/dataModel";
import {
   getCuisineCountryMeta,
   getCuisineDisplayName,
   normalizeCuisine,
   type CountryCode,
} from "@/lib/utils/cuisine-country";

const COLLECTION_COLORS = [
   { color: colors.green, colorDark: colors.greenDark },
   { color: colors.gold, colorDark: colors.goldDark },
   { color: colors.blue, colorDark: colors.blueDark },
   { color: colors.purple, colorDark: colors.purpleDark },
   { color: colors.coral, colorDark: colors.coralDark },
] as const;

export type SmartCategoryFilter = "all" | "quick" | "cuisine";
export type SmartCategoryIcon = "all" | "quick" | "cuisine";

export interface SmartCategory {
   key: string;
   label: string;
   subtitle: string;
   count: number;
   color: string;
   colorDark: string;
   filter: SmartCategoryFilter;
   value?: string;
   icon: SmartCategoryIcon;
   cuisineCountryCode?: CountryCode;
   cuisineDisplayName?: string;
}

export interface UserCollectionCategory {
   key: string;
   id: Doc<"cookbooks">["_id"];
   name: string;
   count: number;
   color: string;
   colorDark: string;
}

export function buildSmartCategories(recipes: Doc<"recipes">[]): SmartCategory[] {
   if (recipes.length === 0) {
      return [];
   }

   const categories: SmartCategory[] = [
      {
         key: "all",
         label: "All Recipes",
         subtitle: "Everything in your collection",
         count: recipes.length,
         color: colors.green,
         colorDark: colors.greenDark,
         filter: "all",
         icon: "all",
      },
   ];

   const quickCount = recipes.filter(recipe => recipe.cookTimeMinutes <= 30).length;
   if (quickCount > 0) {
      categories.push({
         key: "quick",
         label: "Quick Meals",
         subtitle: "Ready in 30 min or less",
         count: quickCount,
         color: colors.gold,
         colorDark: colors.goldDark,
         filter: "quick",
         icon: "quick",
      });
   }

   const cuisineCounts = new Map<string, number>();
   for (const recipe of recipes) {
      const normalizedCuisine = normalizeCuisine(recipe.cuisineType);
      if (!normalizedCuisine) {
         continue;
      }

      cuisineCounts.set(normalizedCuisine, (cuisineCounts.get(normalizedCuisine) ?? 0) + 1);
   }

   for (const [cuisine, count] of [...cuisineCounts.entries()].sort(
      ([aCuisine, aCount], [bCuisine, bCount]) =>
         bCount - aCount || aCuisine.localeCompare(bCuisine),
   )) {
      const cuisineMeta = getCuisineCountryMeta(cuisine);
      const displayCuisine = getCuisineDisplayName(cuisine);
      categories.push({
         key: `cuisine-${cuisine}`,
         label: displayCuisine,
         subtitle: `${displayCuisine} cuisine`,
         count,
         color: colors.primary,
         colorDark: colors.primaryDark,
         filter: "cuisine",
         value: cuisine,
         icon: "cuisine",
         cuisineCountryCode: cuisineMeta?.countryCode,
         cuisineDisplayName: displayCuisine,
      });
   }

   return categories;
}

export function buildUserCollections(cookbooks: Doc<"cookbooks">[]): UserCollectionCategory[] {
   return cookbooks.map((cookbook, index) => {
      const palette = COLLECTION_COLORS[index % COLLECTION_COLORS.length];
      return {
         key: `collection-${cookbook._id}`,
         id: cookbook._id,
         name: cookbook.name,
         count: cookbook.recipeIds.length,
         color: palette.color,
         colorDark: palette.colorDark,
      };
   });
}
