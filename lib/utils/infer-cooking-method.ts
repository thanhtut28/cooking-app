export type CookingMethod =
   | "frying"
   | "boiling"
   | "grilling"
   | "sauteing"
   | "baking"
   | "steaming"
   | "mixing"
   | "plating"
   | "chopping"
   | "simmering"
   | "generic";

export type MethodConfidence = "high" | "medium" | "low";

export interface StepMethodInferenceResult {
   method: CookingMethod;
   confidence: MethodConfidence;
   matchedKeywords: string[];
}

const METHOD_KEYWORDS: Record<Exclude<CookingMethod, "generic">, string[]> = {
   frying: [
      "fry",
      "frying",
      "pan-fry",
      "sear",
      "crispy",
      "crisp",
      "shallow fry",
      "deep fry",
      "sizzle",
   ],
   boiling: ["boil", "boiling", "simmer", "rolling boil", "parboil", "blanch", "broth"],
   grilling: ["grill", "grilling", "char", "barbecue", "bbq", "broil", "skewer", "smoke"],
   sauteing: ["saute", "sauté", "stir-fry", "stir fry", "toss", "wok", "high heat"],
   baking: ["bake", "baking", "oven", "roast", "preheat", "sheet pan", "proof"],
   steaming: ["steam", "steaming", "steamer", "covered", "lid on"],
   mixing: ["mix", "stir", "whisk", "fold", "combine", "beat", "knead"],
   plating: ["plate", "plating", "garnish", "serve", "drizzle", "finish", "arrange"],
   chopping: ["chop", "dice", "slice", "mince", "cut", "prep"],
   simmering: ["simmer", "low heat", "gentle heat", "poach"],
};

const METHOD_PRIORITY: Exclude<CookingMethod, "generic">[] = [
   "grilling",
   "frying",
   "sauteing",
   "boiling",
   "steaming",
   "baking",
   "mixing",
   "plating",
   "chopping",
   "simmering",
];

function normalizeInstruction(value: string): string {
   return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function getConfidence(matchCount: number): MethodConfidence {
   if (matchCount >= 2) {
      return "high";
   }
   if (matchCount === 1) {
      return "medium";
   }
   return "low";
}

export function inferCookingMethod(stepInstruction: string): StepMethodInferenceResult {
   const normalized = normalizeInstruction(stepInstruction);
   const scoreByMethod = new Map<Exclude<CookingMethod, "generic">, string[]>();

   for (const method of METHOD_PRIORITY) {
      const matched = METHOD_KEYWORDS[method].filter(keyword => normalized.includes(keyword));
      scoreByMethod.set(method, matched);
   }

   let bestMethod: Exclude<CookingMethod, "generic"> | null = null;
   let bestMatches: string[] = [];

   for (const method of METHOD_PRIORITY) {
      const matches = scoreByMethod.get(method) ?? [];
      if (matches.length > bestMatches.length) {
         bestMethod = method;
         bestMatches = matches;
      }
   }

   if (!bestMethod || bestMatches.length === 0) {
      return { method: "generic", confidence: "low", matchedKeywords: [] };
   }

   return {
      method: bestMethod,
      confidence: getConfidence(bestMatches.length),
      matchedKeywords: bestMatches,
   };
}

export function formatCookingMethodLabel(method: CookingMethod): string {
   switch (method) {
      case "sauteing":
         return "Saute";
      case "frying":
         return "Frying";
      case "boiling":
         return "Boiling";
      case "grilling":
         return "Grilling";
      case "baking":
         return "Baking";
      case "steaming":
         return "Steaming";
      case "mixing":
         return "Mixing";
      case "plating":
         return "Plating";
      case "chopping":
         return "Chopping";
      case "simmering":
         return "Simmering";
      case "generic":
      default:
         return "Cooking";
   }
}
