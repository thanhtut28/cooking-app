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
   | "roasting"
   | "braising"
   | "poaching"
   | "marinating"
   | "resting"
   | "pressure-cooking"
   | "slow-cooking"
   | "generic";

export type MethodConfidence = "high" | "medium" | "low";

export interface StepMethodInferenceResult {
   method: CookingMethod;
   confidence: MethodConfidence;
   matchedKeywords: string[];
}

interface PhraseRule {
   method: Exclude<CookingMethod, "generic">;
   pattern: RegExp;
   matchedKeyword: string;
   confidence?: MethodConfidence;
}

const METHOD_KEYWORDS: Record<Exclude<CookingMethod, "generic">, string[]> = {
   frying: [
      "fry",
      "pan fry",
      "deep fry",
      "shallow fry",
      "sear",
      "sizzle",
      "crisp up",
   ],
   boiling: ["boil", "rolling boil", "parboil", "blanch"],
   grilling: ["grill", "barbecue", "bbq", "broil", "char", "smoke", "skewer"],
   sauteing: ["saute", "stir fry", "wok", "toss in pan", "sweat the onions"],
   baking: ["bake", "preheat", "oven", "sheet pan", "proof"],
   steaming: [
      "steam",
      "steamer",
      "steam basket",
      "lid on",
      "covered",
      "remove lid",
      "uncover",
      "lid off",
   ],
   mixing: [
      "mix",
      "stir together",
      "whisk",
      "fold",
      "combine",
      "beat",
      "knead",
      "turn",
      "flip",
      "scatter",
      "sprinkle",
      "coat",
      "stir in",
      "fold in",
   ],
   plating: ["plate", "garnish", "drizzle", "serve", "finish with", "top with"],
   chopping: ["chop", "dice", "slice", "mince", "julienne", "cube"],
   simmering: [
      "simmer",
      "low heat",
      "medium heat",
      "gentle heat",
      "reduce on low",
      "heat through",
      "stove",
      "hob",
   ],
   roasting: ["roast", "oven roast"],
   braising: ["braise"],
   poaching: ["poach"],
   marinating: ["marinate", "marinade", "soak overnight"],
   resting: [
      "rest",
      "let stand",
      "set aside",
      "cool completely",
      "chill",
      "remove from heat",
      "leave for",
      "let sit",
      "stand for",
   ],
   "pressure-cooking": ["pressure cook", "pressure cooker", "instant pot"],
   "slow-cooking": ["slow cook", "slow cooker", "crockpot", "crock pot"],
};

const METHOD_PRIORITY: Exclude<CookingMethod, "generic">[] = [
   "pressure-cooking",
   "slow-cooking",
   "braising",
   "roasting",
   "grilling",
   "frying",
   "sauteing",
   "poaching",
   "simmering",
   "boiling",
   "steaming",
   "baking",
   "marinating",
   "resting",
   "chopping",
   "mixing",
   "plating",
];

const KEYWORD_REGEX_CACHE = new Map<string, RegExp>();
const STARTS_WITH_REGEX_CACHE = new Map<string, RegExp>();
const NORMALIZATION_RULES: readonly [RegExp, string][] = [
   [/\bstorve\b/g, "stove"],
   [/\bmeidum\b/g, "medium"],
   [/\bmeduim\b/g, "medium"],
   [/\bcheciken\b/g, "chicken"],
   [/\bchikcen\b/g, "chicken"],
];

const PHRASE_RULES: readonly PhraseRule[] = [
   {
      method: "resting",
      pattern: /\bremove(?:d)?\s+(?:it\s+)?from\s+heat\b/,
      matchedKeyword: "remove from heat",
      confidence: "high",
   },
   {
      method: "resting",
      pattern: /\bleave(?:\s+it)?\s+for\s+\d+(?:\.\d+)?\s*(?:seconds?|minutes?|mins?|hours?|hrs?)\b/,
      matchedKeyword: "leave for time",
      confidence: "high",
   },
   {
      method: "resting",
      pattern: /\blet\s+(?:it|them|this|that|the\s+\w+)?\s*(?:sit|stand|rest)\b/,
      matchedKeyword: "let rest",
      confidence: "high",
   },
   {
      method: "mixing",
      pattern: /\bturn\b.*\bside\b/,
      matchedKeyword: "turn side",
      confidence: "high",
   },
   {
      method: "mixing",
      pattern: /\bscatter\s+over\b/,
      matchedKeyword: "scatter over",
      confidence: "high",
   },
   {
      method: "mixing",
      pattern: /\bsprinkle\s+over\b/,
      matchedKeyword: "sprinkle over",
      confidence: "high",
   },
   {
      method: "steaming",
      pattern: /\bremove\s+lid\b|\buncover\b|\blid\s+off\b/,
      matchedKeyword: "remove lid",
      confidence: "high",
   },
   {
      method: "simmering",
      pattern:
         /\b(?:stove|hob)\b.*\b(?:medium|low)\s+heat\b|\b(?:medium|low)\s+heat\b.*\b(?:stove|hob)\b/,
      matchedKeyword: "stove medium heat",
      confidence: "high",
   },
];

function normalizeInstruction(value: string): string {
   let normalized = value
      .trim()
      .toLowerCase()
      .replace(/[–—]/g, "-")
      .replace(/[.,;:()]/g, " ")
      .replace(/\s+/g, " ");

   for (const [pattern, replacement] of NORMALIZATION_RULES) {
      normalized = normalized.replace(pattern, replacement);
   }

   return normalized.trim();
}

function escapeRegex(value: string): string {
   return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildKeywordRegex(keyword: string): RegExp {
   const normalizedKeyword = keyword.toLowerCase().trim();
   const flexibleCore = escapeRegex(normalizedKeyword)
      .replace(/\\\s+/g, "[\\s-]+")
      .replace(/\\-/g, "[\\s-]?");

   const firstChar = normalizedKeyword[0] ?? "";
   const lastChar = normalizedKeyword[normalizedKeyword.length - 1] ?? "";
   const prefix = /[a-z0-9]/i.test(firstChar) ? "\\b" : "";
   const suffix = /[a-z0-9]/i.test(lastChar) ? "\\b" : "";

   return new RegExp(`${prefix}${flexibleCore}${suffix}`, "i");
}

function buildStartsWithRegex(keyword: string): RegExp {
   const normalizedKeyword = keyword.toLowerCase().trim();
   const flexibleCore = escapeRegex(normalizedKeyword)
      .replace(/\\\s+/g, "[\\s-]+")
      .replace(/\\-/g, "[\\s-]?");
   return new RegExp(`^\\s*(?:then\\s+)?${flexibleCore}\\b`, "i");
}

function matchesKeyword(normalizedInstruction: string, keyword: string): boolean {
   const cached = KEYWORD_REGEX_CACHE.get(keyword);
   if (cached) {
      return cached.test(normalizedInstruction);
   }

   const regex = buildKeywordRegex(keyword);
   KEYWORD_REGEX_CACHE.set(keyword, regex);
   return regex.test(normalizedInstruction);
}

function startsWithKeyword(normalizedInstruction: string, keyword: string): boolean {
   const cached = STARTS_WITH_REGEX_CACHE.get(keyword);
   if (cached) {
      return cached.test(normalizedInstruction);
   }

   const regex = buildStartsWithRegex(keyword);
   STARTS_WITH_REGEX_CACHE.set(keyword, regex);
   return regex.test(normalizedInstruction);
}

function scoreMethod(
   normalizedInstruction: string,
   method: Exclude<CookingMethod, "generic">,
): { score: number; matchedKeywords: string[] } {
   let score = 0;
   const matchedKeywords: string[] = [];

   for (const keyword of METHOD_KEYWORDS[method]) {
      if (!matchesKeyword(normalizedInstruction, keyword)) {
         continue;
      }

      matchedKeywords.push(keyword);
      score += 1;

      if (startsWithKeyword(normalizedInstruction, keyword)) {
         score += 0.35;
      }
   }

   return { score, matchedKeywords };
}

function getConfidence(matchCount: number, score: number): MethodConfidence {
   if (matchCount >= 3 || score >= 2.6) {
      return "high";
   }
   if (matchCount >= 1 || score >= 1) {
      return "medium";
   }
   return "low";
}

function matchPhraseRule(normalizedInstruction: string): StepMethodInferenceResult | null {
   for (const rule of PHRASE_RULES) {
      if (!rule.pattern.test(normalizedInstruction)) {
         continue;
      }

      return {
         method: rule.method,
         confidence: rule.confidence ?? "high",
         matchedKeywords: [rule.matchedKeyword],
      };
   }

   return null;
}

export function inferCookingMethod(stepInstruction: string): StepMethodInferenceResult {
   const normalized = normalizeInstruction(stepInstruction);
   if (!normalized) {
      return { method: "generic", confidence: "low", matchedKeywords: [] };
   }

   const phraseRuleMatch = matchPhraseRule(normalized);
   if (phraseRuleMatch) {
      return phraseRuleMatch;
   }

   let bestMethod: Exclude<CookingMethod, "generic"> | null = null;
   let bestScore = 0;
   let bestMatches: string[] = [];

   for (const method of METHOD_PRIORITY) {
      const { score, matchedKeywords } = scoreMethod(normalized, method);
      if (score > bestScore) {
         bestMethod = method;
         bestScore = score;
         bestMatches = matchedKeywords;
      }
   }

   if (!bestMethod || bestMatches.length === 0) {
      return { method: "generic", confidence: "low", matchedKeywords: [] };
   }

   return {
      method: bestMethod,
      confidence: getConfidence(bestMatches.length, bestScore),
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
      case "roasting":
         return "Roasting";
      case "braising":
         return "Braising";
      case "poaching":
         return "Poaching";
      case "marinating":
         return "Marinating";
      case "resting":
         return "Resting";
      case "pressure-cooking":
         return "Pressure Cooking";
      case "slow-cooking":
         return "Slow Cooking";
      case "generic":
      default:
         return "Cooking";
   }
}
