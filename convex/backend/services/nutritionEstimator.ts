import { Context, Effect, Layer } from "effect";

import type {
  GrocerySection,
  NutritionConfidenceLabel,
  NutritionEstimate,
  NutritionTotals,
  RecipeIngredient,
} from "../types";

export interface NutritionEstimateInput {
  readonly ingredients: ReadonlyArray<RecipeIngredient>;
}

interface NutritionEstimator {
  readonly estimateForRecipe: (
    input: NutritionEstimateInput
  ) => Effect.Effect<NutritionEstimate, never, never>;
}

export const NutritionEstimator =
  Context.GenericTag<NutritionEstimator>("backend/NutritionEstimator");

interface NutrientProfile extends NutritionTotals {
  readonly defaultUnitGrams: number;
}

interface IngredientProfileEntry {
  readonly aliases: ReadonlyArray<string>;
  readonly profile: NutrientProfile;
}

const PROFILE_CATALOG: ReadonlyArray<IngredientProfileEntry> = [
  {
    aliases: ["olive oil", "oil", "vegetable oil", "canola oil", "sunflower oil"],
    profile: {
      caloriesKcal: 884,
      proteinG: 0,
      carbsG: 0,
      fatG: 100,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 2,
      defaultUnitGrams: 14,
    },
  },
  {
    aliases: ["butter", "unsalted butter", "salted butter"],
    profile: {
      caloriesKcal: 717,
      proteinG: 0.9,
      carbsG: 0.1,
      fatG: 81,
      fiberG: 0,
      sugarG: 0.1,
      sodiumMg: 11,
      defaultUnitGrams: 14,
    },
  },
  {
    aliases: ["sugar", "granulated sugar", "white sugar", "brown sugar", "caster sugar"],
    profile: {
      caloriesKcal: 387,
      proteinG: 0,
      carbsG: 100,
      fatG: 0,
      fiberG: 0,
      sugarG: 100,
      sodiumMg: 1,
      defaultUnitGrams: 12,
    },
  },
  {
    aliases: ["honey", "maple syrup"],
    profile: {
      caloriesKcal: 304,
      proteinG: 0.3,
      carbsG: 82.4,
      fatG: 0,
      fiberG: 0.2,
      sugarG: 82,
      sodiumMg: 4,
      defaultUnitGrams: 21,
    },
  },
  {
    aliases: ["flour", "all-purpose flour", "plain flour", "bread flour"],
    profile: {
      caloriesKcal: 364,
      proteinG: 10.3,
      carbsG: 76.3,
      fatG: 1,
      fiberG: 2.7,
      sugarG: 0.3,
      sodiumMg: 2,
      defaultUnitGrams: 120,
    },
  },
  {
    aliases: ["rice", "white rice", "brown rice", "jasmine rice", "basmati rice"],
    profile: {
      caloriesKcal: 365,
      proteinG: 7.1,
      carbsG: 80,
      fatG: 0.7,
      fiberG: 1.3,
      sugarG: 0.1,
      sodiumMg: 5,
      defaultUnitGrams: 185,
    },
  },
  {
    aliases: ["pasta", "spaghetti", "linguine", "penne", "macaroni", "noodles"],
    profile: {
      caloriesKcal: 371,
      proteinG: 13,
      carbsG: 75,
      fatG: 1.5,
      fiberG: 3.2,
      sugarG: 2.7,
      sodiumMg: 6,
      defaultUnitGrams: 56,
    },
  },
  {
    aliases: ["bread", "sourdough", "baguette", "toast"],
    profile: {
      caloriesKcal: 265,
      proteinG: 9,
      carbsG: 49,
      fatG: 3.2,
      fiberG: 2.4,
      sugarG: 5,
      sodiumMg: 490,
      defaultUnitGrams: 30,
    },
  },
  {
    aliases: ["oats", "rolled oats", "oatmeal"],
    profile: {
      caloriesKcal: 389,
      proteinG: 16.9,
      carbsG: 66.3,
      fatG: 6.9,
      fiberG: 10.6,
      sugarG: 0.9,
      sodiumMg: 2,
      defaultUnitGrams: 40,
    },
  },
  {
    aliases: ["chicken", "chicken breast", "chicken thigh", "poultry"],
    profile: {
      caloriesKcal: 165,
      proteinG: 31,
      carbsG: 0,
      fatG: 3.6,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 74,
      defaultUnitGrams: 120,
    },
  },
  {
    aliases: ["beef", "ground beef", "steak"],
    profile: {
      caloriesKcal: 250,
      proteinG: 26,
      carbsG: 0,
      fatG: 15,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 72,
      defaultUnitGrams: 120,
    },
  },
  {
    aliases: ["pork", "pork chop", "bacon"],
    profile: {
      caloriesKcal: 242,
      proteinG: 27,
      carbsG: 0,
      fatG: 14,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 62,
      defaultUnitGrams: 120,
    },
  },
  {
    aliases: ["salmon", "fish", "cod", "tuna", "white fish"],
    profile: {
      caloriesKcal: 206,
      proteinG: 22,
      carbsG: 0,
      fatG: 12,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 60,
      defaultUnitGrams: 120,
    },
  },
  {
    aliases: ["shrimp", "prawn"],
    profile: {
      caloriesKcal: 99,
      proteinG: 24,
      carbsG: 0.2,
      fatG: 0.3,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 111,
      defaultUnitGrams: 85,
    },
  },
  {
    aliases: ["egg", "eggs"],
    profile: {
      caloriesKcal: 143,
      proteinG: 12.6,
      carbsG: 0.7,
      fatG: 9.5,
      fiberG: 0,
      sugarG: 0.4,
      sodiumMg: 142,
      defaultUnitGrams: 50,
    },
  },
  {
    aliases: ["milk", "whole milk"],
    profile: {
      caloriesKcal: 61,
      proteinG: 3.2,
      carbsG: 4.8,
      fatG: 3.3,
      fiberG: 0,
      sugarG: 5.1,
      sodiumMg: 43,
      defaultUnitGrams: 240,
    },
  },
  {
    aliases: ["cream", "heavy cream", "double cream"],
    profile: {
      caloriesKcal: 340,
      proteinG: 2.1,
      carbsG: 2.8,
      fatG: 36,
      fiberG: 0,
      sugarG: 2.8,
      sodiumMg: 40,
      defaultUnitGrams: 30,
    },
  },
  {
    aliases: ["yogurt", "yoghurt", "greek yogurt"],
    profile: {
      caloriesKcal: 97,
      proteinG: 9,
      carbsG: 3.9,
      fatG: 5,
      fiberG: 0,
      sugarG: 3.2,
      sodiumMg: 36,
      defaultUnitGrams: 170,
    },
  },
  {
    aliases: ["cheese", "cheddar", "mozzarella", "parmesan", "feta"],
    profile: {
      caloriesKcal: 370,
      proteinG: 24,
      carbsG: 3,
      fatG: 30,
      fiberG: 0,
      sugarG: 1.5,
      sodiumMg: 700,
      defaultUnitGrams: 30,
    },
  },
  {
    aliases: ["tofu"],
    profile: {
      caloriesKcal: 76,
      proteinG: 8,
      carbsG: 1.9,
      fatG: 4.8,
      fiberG: 0.3,
      sugarG: 0.6,
      sodiumMg: 7,
      defaultUnitGrams: 100,
    },
  },
  {
    aliases: ["beans", "kidney beans", "black beans", "cannellini beans"],
    profile: {
      caloriesKcal: 127,
      proteinG: 8.7,
      carbsG: 22.8,
      fatG: 0.5,
      fiberG: 6.4,
      sugarG: 0.3,
      sodiumMg: 2,
      defaultUnitGrams: 130,
    },
  },
  {
    aliases: ["lentil", "lentils"],
    profile: {
      caloriesKcal: 116,
      proteinG: 9,
      carbsG: 20,
      fatG: 0.4,
      fiberG: 7.9,
      sugarG: 1.8,
      sodiumMg: 2,
      defaultUnitGrams: 130,
    },
  },
  {
    aliases: ["chickpea", "chickpeas", "garbanzo"],
    profile: {
      caloriesKcal: 164,
      proteinG: 8.9,
      carbsG: 27.4,
      fatG: 2.6,
      fiberG: 7.6,
      sugarG: 4.8,
      sodiumMg: 7,
      defaultUnitGrams: 130,
    },
  },
  {
    aliases: ["tomato", "tomatoes", "tomato paste"],
    profile: {
      caloriesKcal: 24,
      proteinG: 1.2,
      carbsG: 5.5,
      fatG: 0.3,
      fiberG: 1.8,
      sugarG: 3.8,
      sodiumMg: 14,
      defaultUnitGrams: 123,
    },
  },
  {
    aliases: ["onion", "shallot", "scallion"],
    profile: {
      caloriesKcal: 40,
      proteinG: 1.1,
      carbsG: 9.3,
      fatG: 0.1,
      fiberG: 1.7,
      sugarG: 4.2,
      sodiumMg: 4,
      defaultUnitGrams: 110,
    },
  },
  {
    aliases: ["garlic"],
    profile: {
      caloriesKcal: 149,
      proteinG: 6.4,
      carbsG: 33.1,
      fatG: 0.5,
      fiberG: 2.1,
      sugarG: 1,
      sodiumMg: 17,
      defaultUnitGrams: 5,
    },
  },
  {
    aliases: ["potato", "potatoes", "sweet potato", "yam"],
    profile: {
      caloriesKcal: 86,
      proteinG: 1.8,
      carbsG: 20.1,
      fatG: 0.1,
      fiberG: 3,
      sugarG: 4.2,
      sodiumMg: 41,
      defaultUnitGrams: 170,
    },
  },
  {
    aliases: ["carrot", "carrots"],
    profile: {
      caloriesKcal: 41,
      proteinG: 0.9,
      carbsG: 9.6,
      fatG: 0.2,
      fiberG: 2.8,
      sugarG: 4.7,
      sodiumMg: 69,
      defaultUnitGrams: 61,
    },
  },
  {
    aliases: ["bell pepper", "capsicum", "pepper"],
    profile: {
      caloriesKcal: 31,
      proteinG: 1,
      carbsG: 6,
      fatG: 0.3,
      fiberG: 2.1,
      sugarG: 4.2,
      sodiumMg: 4,
      defaultUnitGrams: 119,
    },
  },
  {
    aliases: ["broccoli", "broccolini"],
    profile: {
      caloriesKcal: 34,
      proteinG: 2.8,
      carbsG: 6.6,
      fatG: 0.4,
      fiberG: 2.6,
      sugarG: 1.7,
      sodiumMg: 33,
      defaultUnitGrams: 91,
    },
  },
  {
    aliases: ["spinach"],
    profile: {
      caloriesKcal: 23,
      proteinG: 2.9,
      carbsG: 3.6,
      fatG: 0.4,
      fiberG: 2.2,
      sugarG: 0.4,
      sodiumMg: 79,
      defaultUnitGrams: 30,
    },
  },
  {
    aliases: ["mushroom", "mushrooms"],
    profile: {
      caloriesKcal: 22,
      proteinG: 3.1,
      carbsG: 3.3,
      fatG: 0.3,
      fiberG: 1,
      sugarG: 2,
      sodiumMg: 5,
      defaultUnitGrams: 96,
    },
  },
  {
    aliases: ["cabbage", "napa cabbage", "bok choy"],
    profile: {
      caloriesKcal: 25,
      proteinG: 1.3,
      carbsG: 5.8,
      fatG: 0.1,
      fiberG: 2.5,
      sugarG: 3.2,
      sodiumMg: 18,
      defaultUnitGrams: 89,
    },
  },
  {
    aliases: ["zucchini", "courgette"],
    profile: {
      caloriesKcal: 17,
      proteinG: 1.2,
      carbsG: 3.1,
      fatG: 0.3,
      fiberG: 1,
      sugarG: 2.5,
      sodiumMg: 8,
      defaultUnitGrams: 118,
    },
  },
  {
    aliases: ["coconut milk", "coconut cream"],
    profile: {
      caloriesKcal: 230,
      proteinG: 2.3,
      carbsG: 5.5,
      fatG: 23.8,
      fiberG: 2.2,
      sugarG: 3.3,
      sodiumMg: 15,
      defaultUnitGrams: 240,
    },
  },
  {
    aliases: ["soy sauce"],
    profile: {
      caloriesKcal: 53,
      proteinG: 8.1,
      carbsG: 4.9,
      fatG: 0.6,
      fiberG: 0.8,
      sugarG: 0.4,
      sodiumMg: 5493,
      defaultUnitGrams: 15,
    },
  },
  {
    aliases: ["salt", "kosher salt", "sea salt"],
    profile: {
      caloriesKcal: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 38758,
      defaultUnitGrams: 5,
    },
  },
  {
    aliases: ["vinegar", "apple cider vinegar", "white vinegar"],
    profile: {
      caloriesKcal: 18,
      proteinG: 0,
      carbsG: 0.8,
      fatG: 0,
      fiberG: 0,
      sugarG: 0.4,
      sodiumMg: 5,
      defaultUnitGrams: 15,
    },
  },
  {
    aliases: ["lemon juice", "lime juice"],
    profile: {
      caloriesKcal: 22,
      proteinG: 0.4,
      carbsG: 6.9,
      fatG: 0.2,
      fiberG: 0.3,
      sugarG: 2.5,
      sodiumMg: 1,
      defaultUnitGrams: 15,
    },
  },
  {
    aliases: ["corn", "sweet corn"],
    profile: {
      caloriesKcal: 96,
      proteinG: 3.4,
      carbsG: 21,
      fatG: 1.5,
      fiberG: 2.4,
      sugarG: 4.5,
      sodiumMg: 15,
      defaultUnitGrams: 164,
    },
  },
  {
    aliases: ["mayonnaise", "mayo"],
    profile: {
      caloriesKcal: 680,
      proteinG: 1,
      carbsG: 0.6,
      fatG: 75,
      fiberG: 0,
      sugarG: 0.6,
      sodiumMg: 635,
      defaultUnitGrams: 14,
    },
  },
  {
    aliases: ["peanut butter"],
    profile: {
      caloriesKcal: 588,
      proteinG: 25,
      carbsG: 20,
      fatG: 50,
      fiberG: 6,
      sugarG: 9,
      sodiumMg: 430,
      defaultUnitGrams: 16,
    },
  },
  {
    aliases: ["broth", "stock", "chicken stock", "vegetable stock"],
    profile: {
      caloriesKcal: 15,
      proteinG: 1,
      carbsG: 1.2,
      fatG: 0.5,
      fiberG: 0,
      sugarG: 0.2,
      sodiumMg: 500,
      defaultUnitGrams: 240,
    },
  },
];

const PROFILE_LOOKUP = new Map<string, NutrientProfile>();
for (const entry of PROFILE_CATALOG) {
  for (const alias of entry.aliases) {
    PROFILE_LOOKUP.set(normalizeName(alias), entry.profile);
  }
}

const SECTION_FALLBACK_PROFILES: Record<GrocerySection, NutrientProfile> = {
  produce: {
    caloriesKcal: 42,
    proteinG: 1.5,
    carbsG: 8.5,
    fatG: 0.4,
    fiberG: 2.3,
    sugarG: 4.2,
    sodiumMg: 20,
    defaultUnitGrams: 100,
  },
  dairy: {
    caloriesKcal: 122,
    proteinG: 6.1,
    carbsG: 4.5,
    fatG: 8.4,
    fiberG: 0,
    sugarG: 4.2,
    sodiumMg: 112,
    defaultUnitGrams: 120,
  },
  meat: {
    caloriesKcal: 215,
    proteinG: 24,
    carbsG: 0.5,
    fatG: 13,
    fiberG: 0,
    sugarG: 0,
    sodiumMg: 80,
    defaultUnitGrams: 120,
  },
  seafood: {
    caloriesKcal: 165,
    proteinG: 23,
    carbsG: 1,
    fatG: 6,
    fiberG: 0,
    sugarG: 0,
    sodiumMg: 105,
    defaultUnitGrams: 115,
  },
  seasoning: {
    caloriesKcal: 285,
    proteinG: 7.5,
    carbsG: 34,
    fatG: 14,
    fiberG: 11,
    sugarG: 7,
    sodiumMg: 620,
    defaultUnitGrams: 12,
  },
  pantry: {
    caloriesKcal: 320,
    proteinG: 8,
    carbsG: 45,
    fatG: 12,
    fiberG: 5,
    sugarG: 10,
    sodiumMg: 260,
    defaultUnitGrams: 70,
  },
  frozen: {
    caloriesKcal: 115,
    proteinG: 5,
    carbsG: 13,
    fatG: 5,
    fiberG: 2.1,
    sugarG: 3.3,
    sodiumMg: 180,
    defaultUnitGrams: 100,
  },
  bakery: {
    caloriesKcal: 292,
    proteinG: 8.3,
    carbsG: 49,
    fatG: 8.2,
    fiberG: 2.2,
    sugarG: 10.5,
    sodiumMg: 340,
    defaultUnitGrams: 60,
  },
  uncategorized: {
    caloriesKcal: 150,
    proteinG: 5,
    carbsG: 15,
    fatG: 6,
    fiberG: 1.8,
    sugarG: 4,
    sodiumMg: 120,
    defaultUnitGrams: 80,
  },
  other: {
    caloriesKcal: 150,
    proteinG: 5,
    carbsG: 15,
    fatG: 6,
    fiberG: 1.8,
    sugarG: 4,
    sodiumMg: 120,
    defaultUnitGrams: 80,
  },
};

const DEFAULT_FALLBACK_PROFILE: NutrientProfile = {
  caloriesKcal: 140,
  proteinG: 5,
  carbsG: 14,
  fatG: 6,
  fiberG: 1.5,
  sugarG: 3.2,
  sodiumMg: 120,
  defaultUnitGrams: 80,
};

const UNIT_TO_GRAMS = new Map<string, number>([
  ["g", 1],
  ["gram", 1],
  ["grams", 1],
  ["kg", 1000],
  ["kilogram", 1000],
  ["kilograms", 1000],
  ["mg", 0.001],
  ["milligram", 0.001],
  ["milligrams", 0.001],
  ["oz", 28.35],
  ["ounce", 28.35],
  ["ounces", 28.35],
  ["lb", 453.59],
  ["lbs", 453.59],
  ["pound", 453.59],
  ["pounds", 453.59],
  ["ml", 1],
  ["milliliter", 1],
  ["milliliters", 1],
  ["l", 1000],
  ["liter", 1000],
  ["liters", 1000],
  ["cup", 240],
  ["cups", 240],
  ["tbsp", 15],
  ["tablespoon", 15],
  ["tablespoons", 15],
  ["tsp", 5],
  ["teaspoon", 5],
  ["teaspoons", 5],
  ["pinch", 0.36],
  ["pinches", 0.36],
  ["clove", 5],
  ["cloves", 5],
  ["piece", 50],
  ["pieces", 50],
  ["slice", 30],
  ["slices", 30],
  ["can", 400],
  ["cans", 400],
  ["stick", 113],
  ["sticks", 113],
  ["bunch", 75],
  ["bunches", 75],
  ["sprig", 1],
  ["sprigs", 1],
  ["head", 800],
  ["heads", 800],
]);

const UNICODE_FRACTIONS: Record<string, string> = {
  "¼": "1/4",
  "½": "1/2",
  "¾": "3/4",
  "⅐": "1/7",
  "⅑": "1/9",
  "⅒": "1/10",
  "⅓": "1/3",
  "⅔": "2/3",
  "⅕": "1/5",
  "⅖": "2/5",
  "⅗": "3/5",
  "⅘": "4/5",
  "⅙": "1/6",
  "⅚": "5/6",
  "⅛": "1/8",
  "⅜": "3/8",
  "⅝": "5/8",
  "⅞": "7/8",
};

function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,()]/g, " ")
    .replace(/\s+/g, " ");
}

function containsAlias(normalizedName: string, alias: string): boolean {
  return ` ${normalizedName} `.includes(` ${alias} `);
}

function normalizeUnit(unit: string | undefined): string | null {
  if (!unit) {
    return null;
  }

  const normalized = normalizeName(unit).replace(/\./g, "");
  return normalized.length > 0 ? normalized : null;
}

function toNumberValue(token: string): number | null {
  const trimmed = token.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.includes("/")) {
    const [numeratorRaw, denominatorRaw] = trimmed.split("/");
    const numerator = Number.parseFloat(numeratorRaw);
    const denominator = Number.parseFloat(denominatorRaw);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
      return null;
    }

    return numerator / denominator;
  }

  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeQuantity(rawQuantity: string | undefined): string {
  const source = rawQuantity ?? "";
  let normalized = source;

  for (const [unicode, ascii] of Object.entries(UNICODE_FRACTIONS)) {
    normalized = normalized.replaceAll(unicode, ` ${ascii} `);
  }

  return normalized
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function parseQuantityAmount(quantity: string | undefined): {
  amount: number | null;
  confidence: number;
} {
  const normalized = normalizeQuantity(quantity);
  if (!normalized) {
    return { amount: null, confidence: 0.35 };
  }

  const rangeMatch = normalized.match(
    /^(.+?)\s*(?:-|–|to)\s*(.+)$/
  );
  if (rangeMatch) {
    const lower = parseSimpleAmount(rangeMatch[1]);
    const upper = parseSimpleAmount(rangeMatch[2]);
    if (lower !== null && upper !== null) {
      return { amount: (lower + upper) / 2, confidence: 0.85 };
    }
  }

  const amount = parseSimpleAmount(normalized);
  if (amount !== null) {
    return { amount, confidence: 0.95 };
  }

  return { amount: null, confidence: 0.35 };
}

function parseSimpleAmount(value: string): number | null {
  const mixedMatch = value.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    const whole = Number.parseFloat(mixedMatch[1]);
    const fraction = toNumberValue(`${mixedMatch[2]}/${mixedMatch[3]}`);
    if (Number.isFinite(whole) && fraction !== null) {
      return whole + fraction;
    }
  }

  const direct = toNumberValue(value);
  if (direct !== null) {
    return direct;
  }

  const tokens = value.match(/\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+/g);
  if (!tokens || tokens.length === 0) {
    return null;
  }

  let total = 0;
  let found = false;
  for (const token of tokens) {
    const normalizedToken = token.trim();
    if (!normalizedToken) {
      continue;
    }

    if (normalizedToken.includes(" ")) {
      const [wholeRaw, fractionRaw] = normalizedToken.split(" ");
      const whole = toNumberValue(wholeRaw);
      const fraction = toNumberValue(fractionRaw);
      if (whole !== null && fraction !== null) {
        total += whole + fraction;
        found = true;
      }
      continue;
    }

    const numericValue = toNumberValue(normalizedToken);
    if (numericValue !== null) {
      total += numericValue;
      found = true;
    }
  }

  return found ? total : null;
}

function emptyTotals(): NutritionTotals {
  return {
    caloriesKcal: 0,
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
    fiberG: 0,
    sugarG: 0,
    sodiumMg: 0,
  };
}

function addTotals(target: NutritionTotals, addition: NutritionTotals): NutritionTotals {
  return {
    caloriesKcal: target.caloriesKcal + addition.caloriesKcal,
    proteinG: target.proteinG + addition.proteinG,
    carbsG: target.carbsG + addition.carbsG,
    fatG: target.fatG + addition.fatG,
    fiberG: target.fiberG + addition.fiberG,
    sugarG: target.sugarG + addition.sugarG,
    sodiumMg: target.sodiumMg + addition.sodiumMg,
  };
}

function scaleByWeight(profile: NutrientProfile, grams: number): NutritionTotals {
  const factor = Math.max(grams, 0) / 100;
  return {
    caloriesKcal: profile.caloriesKcal * factor,
    proteinG: profile.proteinG * factor,
    carbsG: profile.carbsG * factor,
    fatG: profile.fatG * factor,
    fiberG: profile.fiberG * factor,
    sugarG: profile.sugarG * factor,
    sodiumMg: profile.sodiumMg * factor,
  };
}

function findProfile(
  ingredientName: string,
  section: GrocerySection | undefined
): { profile: NutrientProfile; matchConfidence: number } {
  const normalizedName = normalizeName(ingredientName);
  const direct = PROFILE_LOOKUP.get(normalizedName);
  if (direct) {
    return { profile: direct, matchConfidence: 1 };
  }

  for (const [alias, profile] of PROFILE_LOOKUP.entries()) {
    if (containsAlias(normalizedName, alias)) {
      return { profile, matchConfidence: 0.86 };
    }
  }

  for (const token of normalizedName.split(" ")) {
    const matchedByToken = PROFILE_LOOKUP.get(token);
    if (matchedByToken) {
      return { profile: matchedByToken, matchConfidence: 0.72 };
    }
  }

  if (section) {
    return {
      profile: SECTION_FALLBACK_PROFILES[section],
      matchConfidence: 0.5,
    };
  }

  return { profile: DEFAULT_FALLBACK_PROFILE, matchConfidence: 0.35 };
}

function resolveWeightInGrams(
  ingredient: RecipeIngredient,
  profile: NutrientProfile
): { grams: number; quantityConfidence: number; unitConfidence: number } {
  const quantityResult = parseQuantityAmount(ingredient.quantity);
  const amount = quantityResult.amount ?? 1;
  const normalizedUnit = normalizeUnit(ingredient.unit);

  if (normalizedUnit) {
    const unitWeight = UNIT_TO_GRAMS.get(normalizedUnit);
    if (unitWeight !== undefined) {
      return {
        grams: amount * unitWeight,
        quantityConfidence: quantityResult.confidence,
        unitConfidence: 1,
      };
    }

    return {
      grams: amount * profile.defaultUnitGrams,
      quantityConfidence: quantityResult.confidence,
      unitConfidence: 0.55,
    };
  }

  if (amount >= 10) {
    return {
      grams: amount,
      quantityConfidence: quantityResult.confidence,
      unitConfidence: 0.7,
    };
  }

  return {
    grams: amount * profile.defaultUnitGrams,
    quantityConfidence: quantityResult.confidence,
    unitConfidence: 0.58,
  };
}

function toConfidenceLabel(confidence: number): NutritionConfidenceLabel {
  if (confidence >= 0.75) {
    return "high";
  }

  if (confidence >= 0.5) {
    return "medium";
  }

  return "low";
}

function roundTotals(totals: NutritionTotals): NutritionTotals {
  const round = (value: number, decimals: number) => {
    const multiplier = 10 ** decimals;
    return Math.round(value * multiplier) / multiplier;
  };

  return {
    caloriesKcal: round(totals.caloriesKcal, 0),
    proteinG: round(totals.proteinG, 1),
    carbsG: round(totals.carbsG, 1),
    fatG: round(totals.fatG, 1),
    fiberG: round(totals.fiberG, 1),
    sugarG: round(totals.sugarG, 1),
    sodiumMg: round(totals.sodiumMg, 0),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

export function estimateRecipeNutrition(
  input: NutritionEstimateInput
): NutritionEstimate {
  let total = emptyTotals();
  let confidenceTotal = 0;

  for (const ingredient of input.ingredients) {
    const displayName = ingredient.normalizedName ?? ingredient.name;
    const profileMatch = findProfile(displayName, ingredient.section);
    const amount = resolveWeightInGrams(ingredient, profileMatch.profile);
    const ingredientTotals = scaleByWeight(profileMatch.profile, amount.grams);
    total = addTotals(total, ingredientTotals);

    const confidenceScore = clamp(
      amount.quantityConfidence * 0.35 +
        amount.unitConfidence * 0.25 +
        profileMatch.matchConfidence * 0.4,
      0.2,
      1
    );
    confidenceTotal += confidenceScore;
  }

  const averagedConfidence =
    input.ingredients.length > 0
      ? confidenceTotal / input.ingredients.length
      : 0.35;
  const confidence = clamp(averagedConfidence, 0, 1);

  return {
    basis: "per_recipe",
    totals: roundTotals(total),
    confidence: Math.round(confidence * 100) / 100,
    confidenceLabel: toConfidenceLabel(confidence),
    estimationSource: "heuristic",
    computedAt: Date.now(),
  };
}

export const NutritionEstimatorLive = Layer.succeed(NutritionEstimator, {
  estimateForRecipe: (input) => Effect.succeed(estimateRecipeNutrition(input)),
});
