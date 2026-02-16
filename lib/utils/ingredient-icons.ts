import {
  ALL_INGREDIENT_ICON_KEYS,
  type IngredientIconKey,
} from "@/lib/utils/ingredient-icon-keys";

export const UNKNOWN_INGREDIENT_ICON_KEY: IngredientIconKey = "other";

const ICON_HINTS: Array<{ key: IngredientIconKey; tokens: string[] }> = [
  { key: "tomato", tokens: ["tomato", "tomatoes", "passata"] },
  { key: "onion", tokens: ["onion", "shallot", "scallion", "spring onion", "green onion", "leek"] },
  { key: "garlic", tokens: ["garlic"] },
  { key: "potato", tokens: ["potato", "potatoes", "sweet potato", "yam"] },
  { key: "carrot", tokens: ["carrot", "carrots"] },
  { key: "broccoli", tokens: ["broccoli", "broccolini", "brussels sprouts"] },
  { key: "mushroom", tokens: ["mushroom", "mushrooms", "portobello", "shiitake"] },
  { key: "ginger", tokens: ["ginger", "galangal"] },
  { key: "eggplant", tokens: ["eggplant", "aubergine"] },
  { key: "chili", tokens: ["chili", "chilli", "bird eye"] },
  { key: "radish", tokens: ["radish", "radishes", "daikon"] },
  { key: "beet", tokens: ["beet", "beets", "beetroot"] },
  { key: "artichoke", tokens: ["artichoke", "artichokes"] },
  { key: "cucumber", tokens: ["cucumber", "english cucumber", "persian cucumber"] },
  { key: "cauliflower", tokens: ["cauliflower", "cauliflower florets"] },
  { key: "zucchini", tokens: ["zucchini", "courgette"] },
  { key: "asparagus", tokens: ["asparagus", "asparagus spears"] },
  { key: "celery", tokens: ["celery", "celery stalk"] },
  { key: "cabbage", tokens: ["cabbage", "napa cabbage", "savoy cabbage", "red cabbage"] },
  { key: "pea", tokens: ["pea", "peas", "green peas", "snow pea", "snap pea"] },
  { key: "corn", tokens: ["corn"] },
  { key: "avocado", tokens: ["avocado", "avocados"] },
  { key: "coconut", tokens: ["coconut", "coconut flakes", "desiccated coconut", "shredded coconut"] },
  { key: "pumpkin", tokens: ["pumpkin", "squash", "butternut", "kabocha"] },
  { key: "olive", tokens: ["olive", "olives", "kalamata"] },
  { key: "grape", tokens: ["grape", "grapes", "raisin", "raisins", "sultana"] },
  { key: "lemon", tokens: ["lemon", "lime", "orange", "grapefruit", "citrus"] },
  { key: "pepper", tokens: ["pepper", "capsicum", "chili", "jalapeno", "poblano", "serrano", "habanero"] },
  { key: "leafy", tokens: ["spinach", "lettuce", "kale", "arugula", "romaine", "chard", "collard"] },
  { key: "herb", tokens: ["parsley", "cilantro", "basil", "thyme", "rosemary", "oregano", "mint", "chives", "sage"] },
  { key: "spice", tokens: ["paprika", "cumin", "coriander", "turmeric", "garam masala", "curry powder", "cinnamon", "nutmeg"] },
  { key: "vanilla", tokens: ["vanilla", "vanilla extract", "vanilla bean", "vanilla paste"] },
  { key: "apple", tokens: ["apple"] },
  { key: "banana", tokens: ["banana"] },
  { key: "berry", tokens: ["berry", "berries", "strawberry", "blueberry", "raspberry", "blackberry", "cranberry"] },
  { key: "pineapple", tokens: ["pineapple", "ananas"] },
  { key: "mango", tokens: ["mango", "mangoes"] },
  { key: "pear", tokens: ["pear", "pears"] },
  { key: "peach", tokens: ["peach", "peaches", "nectarine"] },
  { key: "cherry", tokens: ["cherry", "cherries", "maraschino"] },
  { key: "date", tokens: ["date", "dates", "medjool"] },
  { key: "watermelon", tokens: ["watermelon"] },
  { key: "kiwi", tokens: ["kiwi", "kiwifruit"] },
  { key: "juice", tokens: ["juice", "fruit juice", "vegetable juice", "grape juice"] },
  { key: "egg", tokens: ["egg", "eggs"] },
  { key: "cream", tokens: ["cream", "heavy cream", "double cream", "whipping cream"] },
  { key: "milk", tokens: ["milk", "almond milk", "soy milk", "oat milk", "coconut milk", "evaporated milk", "condensed milk", "sweetened condensed milk"] },
  { key: "cheese", tokens: ["cheese", "mozzarella", "parmesan", "cheddar", "feta", "gouda", "ricotta", "provolone"] },
  { key: "butter", tokens: ["butter", "ghee"] },
  { key: "yogurt", tokens: ["yogurt", "yoghurt", "skyr"] },
  { key: "duck", tokens: ["duck", "duck breast", "duck leg"] },
  { key: "turkey", tokens: ["turkey", "ground turkey", "turkey breast"] },
  { key: "chicken", tokens: ["chicken"] },
  { key: "beef", tokens: ["beef", "steak", "brisket", "chuck", "flank", "mince"] },
  { key: "pork", tokens: ["pork", "ham", "prosciutto", "chorizo", "salami", "pancetta"] },
  { key: "bacon", tokens: ["bacon", "smoked bacon", "streaky bacon", "turkey bacon"] },
  { key: "sausage", tokens: ["sausage", "italian sausage", "bratwurst", "hot dog", "andouille"] },
  { key: "lamb", tokens: ["lamb", "mutton"] },
  { key: "cod", tokens: ["cod", "cod fillet"] },
  { key: "salmon", tokens: ["salmon", "smoked salmon", "salmon fillet"] },
  { key: "tuna", tokens: ["tuna", "canned tuna", "albacore"] },
  { key: "fish", tokens: ["fish", "tilapia", "sardine", "anchovy", "halibut", "snapper"] },
  { key: "shrimp", tokens: ["shrimp", "prawn"] },
  { key: "scallop", tokens: ["scallop", "scallops"] },
  { key: "squid", tokens: ["squid", "calamari"] },
  { key: "crab", tokens: ["crab", "crabmeat", "surimi"] },
  { key: "clam", tokens: ["clam", "clams", "mussel", "mussels"] },
  { key: "lobster", tokens: ["lobster", "langoustine"] },
  { key: "octopus", tokens: ["octopus", "tentacle"] },
  { key: "tofu", tokens: ["tofu", "tempeh", "seitan"] },
  { key: "quinoa", tokens: ["quinoa", "tricolor quinoa"] },
  { key: "barley", tokens: ["barley", "pearl barley", "hulled barley"] },
  { key: "lentil", tokens: ["lentil", "lentils", "red lentils", "green lentils"] },
  { key: "chickpea", tokens: ["chickpea", "chickpeas", "garbanzo"] },
  { key: "edamame", tokens: ["edamame", "soybeans", "young soybeans"] },
  { key: "rice", tokens: ["rice", "jasmine", "basmati", "sushi rice", "arborio", "wild rice", "quinoa", "couscous"] },
  { key: "oat", tokens: ["oat", "oats", "rolled oats", "oatmeal"] },
  { key: "pasta", tokens: ["pasta", "spaghetti", "macaroni", "penne", "linguine", "rigatoni", "fusilli", "farfalle", "ravioli", "tortellini", "lasagna"] },
  { key: "noodle", tokens: ["noodle", "noodles", "ramen", "udon", "soba", "vermicelli", "pho"] },
  { key: "bread", tokens: ["bread", "bagel", "bun", "toast", "breadcrumb", "tortilla", "pita", "naan", "croissant"] },
  { key: "flour", tokens: ["flour", "corn flour", "cornstarch", "rice flour"] },
  { key: "bean", tokens: ["bean", "beans", "lentil", "chickpea", "cannellini", "pinto"] },
  { key: "nut", tokens: ["nut", "nuts", "almond", "cashew", "peanut", "pistachio", "pecan", "hazelnut", "seed"] },
  { key: "peanutbutter", tokens: ["peanut butter", "nut butter"] },
  { key: "chocolate", tokens: ["chocolate", "cocoa", "cacao", "choc chip"] },
  { key: "gelatin", tokens: ["gelatin", "gelatine", "agar agar", "agar", "jelly powder"] },
  { key: "bakingsoda", tokens: ["baking soda", "bicarbonate of soda", "bicarb soda", "sodium bicarbonate"] },
  { key: "bakingpowder", tokens: ["baking powder", "double acting baking powder", "leavening powder"] },
  { key: "syrup", tokens: ["syrup", "maple syrup", "corn syrup", "golden syrup", "simple syrup"] },
  { key: "honey", tokens: ["honey", "raw honey", "manuka honey"] },
  { key: "water", tokens: ["water", "sparkling water", "mineral water", "drinking water"] },
  { key: "ice", tokens: ["ice", "ice cubes", "crushed ice"] },
  { key: "wine", tokens: ["wine", "red wine", "white wine", "cooking wine"] },
  { key: "beer", tokens: ["beer", "lager", "ale", "stout"] },
  { key: "coffee", tokens: ["coffee", "espresso"] },
  { key: "tea", tokens: ["tea", "matcha"] },
  { key: "yeast", tokens: ["yeast", "leavening"] },
  { key: "broth", tokens: ["broth", "stock", "bouillon"] },
  { key: "seaweed", tokens: ["seaweed", "nori", "kombu", "wakame"] },
  { key: "mayonnaise", tokens: ["mayonnaise", "mayo", "aioli"] },
  { key: "mustard", tokens: ["mustard", "dijon"] },
  { key: "ketchup", tokens: ["ketchup", "catsup"] },
  { key: "vinegar", tokens: ["vinegar", "balsamic", "cider vinegar", "rice vinegar"] },
  { key: "oil", tokens: ["oil", "olive oil", "canola", "sesame oil", "avocado oil", "coconut oil", "sunflower oil"] },
  { key: "sugar", tokens: ["sugar", "maple syrup", "agave", "molasses"] },
  { key: "salt", tokens: ["salt", "sea salt", "kosher salt", "table salt"] },
  { key: "soy", tokens: ["soy sauce", "tamari", "shoyu", "coconut aminos"] },
  { key: "jam", tokens: ["jam", "jelly", "preserve", "marmalade"] },
  { key: "sauce", tokens: ["sauce", "ketchup", "mustard", "vinegar", "mayo", "mayonnaise", "bbq", "pesto", "salsa", "paste"] },
];

const NOTE_SEPARATOR_REGEX = /[,;]|(?:\s-\s)/;

interface IngredientTextSegments {
  readonly main: string;
  readonly notes: ReadonlyArray<string>;
  readonly full: string;
}

interface PreparedHint {
  readonly key: IngredientIconKey;
  readonly tokenPhrases: ReadonlyArray<ReadonlyArray<string>>;
}

function singularizeToken(token: string): string {
  if (token.length <= 3) {
    return token;
  }

  if (token.endsWith("ies")) {
    return `${token.slice(0, -3)}y`;
  }

  if (token.endsWith("es") && !token.endsWith("ses")) {
    return token.slice(0, -2);
  }

  if (token.endsWith("s") && !token.endsWith("ss")) {
    return token.slice(0, -1);
  }

  return token;
}

function tokenizePhrase(value: string): Array<string> {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => singularizeToken(token));
}

function containsPhrase(
  sourceTokens: ReadonlyArray<string>,
  phraseTokens: ReadonlyArray<string>
): boolean {
  if (phraseTokens.length === 0 || phraseTokens.length > sourceTokens.length) {
    return false;
  }

  const lastStart = sourceTokens.length - phraseTokens.length;
  for (let start = 0; start <= lastStart; start += 1) {
    let matches = true;
    for (let offset = 0; offset < phraseTokens.length; offset += 1) {
      if (sourceTokens[start + offset] !== phraseTokens[offset]) {
        matches = false;
        break;
      }
    }
    if (matches) {
      return true;
    }
  }

  return false;
}

const PREPARED_ICON_HINTS: ReadonlyArray<PreparedHint> = ICON_HINTS.map((hint) => ({
  key: hint.key,
  tokenPhrases: hint.tokens
    .map((token) => tokenizePhrase(token))
    .filter((tokens) => tokens.length > 0),
}));

function splitIngredientText(value: string): IngredientTextSegments {
  const compact = value.toLowerCase().replace(/\s+/g, " ").trim();
  if (!compact) {
    return { main: "", notes: [], full: "" };
  }

  const noteMatches = Array.from(compact.matchAll(/\(([^)]*)\)/g))
    .map((match) => match[1]?.trim() ?? "")
    .filter((part) => part.length > 0);

  const withoutParentheses = compact.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  const phraseChunks = withoutParentheses
    .split(NOTE_SEPARATOR_REGEX)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 0);

  const [main, ...trailingNotes] = phraseChunks;
  const notes = [...noteMatches, ...trailingNotes];

  return {
    main: main ?? withoutParentheses,
    notes,
    full: compact,
  };
}

function findHintMatch(segment: string): IngredientIconKey | null {
  const sourceTokens = tokenizePhrase(segment);
  if (sourceTokens.length === 0) {
    return null;
  }

  let bestMatch: {
    key: IngredientIconKey;
    score: number;
    hits: number;
    longestPhrase: number;
  } | null = null;

  for (const hint of PREPARED_ICON_HINTS) {
    let hits = 0;
    let longestPhrase = 0;

    for (const phraseTokens of hint.tokenPhrases) {
      if (!containsPhrase(sourceTokens, phraseTokens)) {
        continue;
      }
      hits += 1;
      longestPhrase = Math.max(longestPhrase, phraseTokens.length);
    }

    if (hits === 0) {
      continue;
    }

    const score = hits / Math.max(hint.tokenPhrases.length, sourceTokens.length);
    const isBetter =
      bestMatch === null ||
      score > bestMatch.score ||
      (score === bestMatch.score && hits > bestMatch.hits) ||
      (score === bestMatch.score &&
        hits === bestMatch.hits &&
        longestPhrase > bestMatch.longestPhrase);

    if (isBetter) {
      bestMatch = {
        key: hint.key,
        score,
        hits,
        longestPhrase,
      };
    }
  }

  return bestMatch?.key ?? null;
}

function isKnownIconKey(value: string | undefined): value is IngredientIconKey {
  return Boolean(value && (ALL_INGREDIENT_ICON_KEYS as readonly string[]).includes(value));
}

export function resolveIngredientIconKey(input: {
  iconKey?: string;
  ingredientName?: string;
}): IngredientIconKey {
  if (isKnownIconKey(input.iconKey)) {
    return input.iconKey;
  }

  const ingredientName = input.ingredientName?.trim();
  if (!ingredientName) {
    return UNKNOWN_INGREDIENT_ICON_KEY;
  }

  const segments = splitIngredientText(ingredientName);
  const orderedSearchSpace = [segments.main, ...segments.notes, segments.full]
    .map((segment) => segment.trim())
    .filter((segment, index, source) => segment.length > 0 && source.indexOf(segment) === index);

  for (const segment of orderedSearchSpace) {
    const iconKey = findHintMatch(segment);
    if (iconKey) {
      return iconKey;
    }
  }

  return UNKNOWN_INGREDIENT_ICON_KEY;
}
