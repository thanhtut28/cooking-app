import { Context, Effect, Layer } from "effect";

import type {
  GrocerySection,
  IngredientClassificationSource,
  RecipeIngredient,
} from "../types";
import { normalizeIngredientTextCanonical } from "./ingredientTextNormalizer";

interface ClassifiedIngredientFields {
  readonly normalizedName: string;
  readonly iconKey: string;
  readonly section: GrocerySection;
  readonly classificationConfidence: number;
  readonly classificationSource: IngredientClassificationSource;
}

export interface IngredientCatalogEntry {
  readonly canonicalName: string;
  readonly iconKey: string;
  readonly section: GrocerySection;
  readonly aliases: ReadonlyArray<string>;
  readonly keywords: ReadonlyArray<string>;
}

export interface IngredientCatalogSnapshotEntry {
  readonly canonicalName: string;
  readonly iconKey: string;
  readonly section: GrocerySection;
  readonly aliases: ReadonlyArray<string>;
  readonly keywords: ReadonlyArray<string>;
}

export interface IngredientCatalogSuggestion {
  readonly canonicalName: string;
  readonly iconKey: string;
  readonly section: GrocerySection;
  readonly aliases: ReadonlyArray<string>;
  readonly matchSource:
    | "canonical_prefix"
    | "canonical_substring"
    | "alias_prefix"
    | "alias_substring"
    | "token_prefix";
  readonly matchText: string;
}

export interface IngredientClassificationResult {
  readonly normalizedName: string;
  readonly iconKey: string;
  readonly section: GrocerySection;
  readonly classificationSource: IngredientClassificationSource;
  readonly classificationConfidence: number;
}

interface IngredientClassifier {
  readonly classifyIngredient: (
    ingredient: RecipeIngredient
  ) => Effect.Effect<RecipeIngredient, never, never>;
  readonly classifyIngredients: (
    ingredients: ReadonlyArray<RecipeIngredient>
  ) => Effect.Effect<Array<RecipeIngredient>, never, never>;
}

export const IngredientClassifier =
  Context.GenericTag<IngredientClassifier>("backend/IngredientClassifier");

const DESCRIPTOR_TOKENS = new Set([
  "fresh",
  "frozen",
  "dried",
  "minced",
  "chopped",
  "sliced",
  "diced",
  "large",
  "small",
  "medium",
  "boneless",
  "skinless",
  "ground",
  "optional",
  "to",
  "taste",
  "for",
  "garnish",
  "and",
]);

const CATALOG: ReadonlyArray<IngredientCatalogEntry> = [
  {
    canonicalName: "tomato",
    iconKey: "tomato",
    section: "produce",
    aliases: [
      "tomatoes",
      "cherry tomatoes",
      "roma tomatoes",
      "grape tomatoes",
      "plum tomatoes",
      "heirloom tomatoes",
      "tomato passata",
    ],
    keywords: ["tomato", "tomatoes", "passata"],
  },
  {
    canonicalName: "onion",
    iconKey: "onion",
    section: "produce",
    aliases: [
      "yellow onion",
      "red onion",
      "white onion",
      "shallot",
      "scallion",
      "spring onion",
      "green onion",
      "leek",
      "sweet onion",
    ],
    keywords: ["onion", "shallot", "scallion", "spring onion", "green onion", "leek"],
  },
  {
    canonicalName: "garlic",
    iconKey: "garlic",
    section: "produce",
    aliases: ["garlic clove", "garlic cloves"],
    keywords: ["garlic", "clove"],
  },
  {
    canonicalName: "potato",
    iconKey: "potato",
    section: "produce",
    aliases: [
      "potatoes",
      "russet potato",
      "yukon gold potato",
      "sweet potato",
      "sweet potatoes",
      "yam",
      "baby potato",
    ],
    keywords: ["potato", "potatoes", "sweet potato", "yam"],
  },
  {
    canonicalName: "carrot",
    iconKey: "carrot",
    section: "produce",
    aliases: ["carrots"],
    keywords: ["carrot", "carrots"],
  },
  {
    canonicalName: "broccoli",
    iconKey: "broccoli",
    section: "produce",
    aliases: [
      "broccoli florets",
      "broccolini",
      "brussels sprouts",
    ],
    keywords: ["broccoli", "floret", "broccolini", "sprouts"],
  },
  {
    canonicalName: "mushroom",
    iconKey: "mushroom",
    section: "produce",
    aliases: [
      "mushrooms",
      "button mushrooms",
      "cremini mushrooms",
      "portobello mushrooms",
      "shiitake mushrooms",
      "oyster mushrooms",
    ],
    keywords: ["mushroom", "mushrooms", "cremini", "button", "portobello", "shiitake"],
  },
  {
    canonicalName: "ginger",
    iconKey: "ginger",
    section: "produce",
    aliases: ["ginger root", "fresh ginger", "minced ginger", "galangal"],
    keywords: ["ginger", "galangal"],
  },
  {
    canonicalName: "eggplant",
    iconKey: "eggplant",
    section: "produce",
    aliases: ["aubergine", "baby eggplant"],
    keywords: ["eggplant", "aubergine"],
  },
  {
    canonicalName: "chili",
    iconKey: "chili",
    section: "produce",
    aliases: [
      "chili pepper",
      "chilli pepper",
      "red chili",
      "green chili",
      "bird's eye chili",
    ],
    keywords: ["chili", "chilli", "bird eye"],
  },
  {
    canonicalName: "radish",
    iconKey: "radish",
    section: "produce",
    aliases: ["radishes", "daikon", "white radish", "red radish"],
    keywords: ["radish", "radishes", "daikon"],
  },
  {
    canonicalName: "beet",
    iconKey: "beet",
    section: "produce",
    aliases: ["beets", "beetroot", "golden beet", "red beet"],
    keywords: ["beet", "beets", "beetroot"],
  },
  {
    canonicalName: "artichoke",
    iconKey: "artichoke",
    section: "produce",
    aliases: ["artichokes", "globe artichoke", "baby artichoke", "artichoke hearts"],
    keywords: ["artichoke", "artichokes", "artichoke hearts"],
  },
  {
    canonicalName: "cucumber",
    iconKey: "cucumber",
    section: "produce",
    aliases: ["english cucumber", "persian cucumber", "pickling cucumber"],
    keywords: ["cucumber", "english cucumber", "persian cucumber"],
  },
  {
    canonicalName: "cauliflower",
    iconKey: "cauliflower",
    section: "produce",
    aliases: ["cauliflower florets", "cauliflower head"],
    keywords: ["cauliflower", "floret"],
  },
  {
    canonicalName: "zucchini",
    iconKey: "zucchini",
    section: "produce",
    aliases: ["courgette", "baby zucchini"],
    keywords: ["zucchini", "courgette"],
  },
  {
    canonicalName: "asparagus",
    iconKey: "asparagus",
    section: "produce",
    aliases: ["asparagus spear", "asparagus spears"],
    keywords: ["asparagus", "spear"],
  },
  {
    canonicalName: "celery",
    iconKey: "celery",
    section: "produce",
    aliases: ["celery stalk", "celery sticks"],
    keywords: ["celery", "stalk"],
  },
  {
    canonicalName: "cabbage",
    iconKey: "cabbage",
    section: "produce",
    aliases: ["green cabbage", "red cabbage", "savoy cabbage", "napa cabbage", "bok choy"],
    keywords: ["cabbage", "savoy", "napa", "bok choy"],
  },
  {
    canonicalName: "peas",
    iconKey: "pea",
    section: "produce",
    aliases: ["green peas", "snow peas", "snap peas", "garden peas", "split peas"],
    keywords: ["pea", "peas", "snow pea", "snap pea", "green pea"],
  },
  {
    canonicalName: "corn",
    iconKey: "corn",
    section: "produce",
    aliases: ["sweet corn", "corn kernels"],
    keywords: ["corn", "kernel"],
  },
  {
    canonicalName: "avocado",
    iconKey: "avocado",
    section: "produce",
    aliases: ["avocados"],
    keywords: ["avocado", "avocados"],
  },
  {
    canonicalName: "coconut",
    iconKey: "coconut",
    section: "produce",
    aliases: [
      "coconut flesh",
      "coconut flakes",
      "desiccated coconut",
      "shredded coconut",
      "coconut cream",
    ],
    keywords: ["coconut", "desiccated coconut", "shredded coconut", "coconut cream"],
  },
  {
    canonicalName: "pumpkin",
    iconKey: "pumpkin",
    section: "produce",
    aliases: [
      "pumpkin puree",
      "butternut squash",
      "acorn squash",
      "kabocha squash",
    ],
    keywords: ["pumpkin", "squash", "butternut", "kabocha"],
  },
  {
    canonicalName: "olive",
    iconKey: "olive",
    section: "produce",
    aliases: ["green olives", "black olives", "kalamata olives", "stuffed olives"],
    keywords: ["olive", "olives", "kalamata"],
  },
  {
    canonicalName: "grapes",
    iconKey: "grape",
    section: "produce",
    aliases: ["grape", "red grapes", "green grapes", "raisins", "sultanas"],
    keywords: ["grape", "grapes", "raisin", "raisins", "sultana", "sultanas"],
  },
  {
    canonicalName: "bell pepper",
    iconKey: "pepper",
    section: "produce",
    aliases: [
      "pepper",
      "capsicum",
      "jalapeno",
      "chili pepper",
      "red pepper",
      "green bell pepper",
      "yellow bell pepper",
      "poblano pepper",
      "serrano pepper",
      "habanero pepper",
    ],
    keywords: ["pepper", "capsicum", "jalapeno", "chili", "poblano", "serrano", "habanero"],
  },
  {
    canonicalName: "leafy greens",
    iconKey: "leafy",
    section: "produce",
    aliases: [
      "spinach",
      "lettuce",
      "kale",
      "bok choy",
      "arugula",
      "romaine lettuce",
      "swiss chard",
      "collard greens",
    ],
    keywords: [
      "spinach",
      "lettuce",
      "kale",
      "greens",
      "arugula",
      "romaine",
      "chard",
      "collard",
    ],
  },
  {
    canonicalName: "herbs",
    iconKey: "herb",
    section: "produce",
    aliases: [
      "basil",
      "parsley",
      "cilantro",
      "thyme",
      "rosemary",
      "dill",
      "oregano",
      "mint",
      "chives",
      "sage",
    ],
    keywords: ["basil", "parsley", "cilantro", "thyme", "rosemary", "oregano", "mint", "chives", "sage", "herb"],
  },
  {
    canonicalName: "spice",
    iconKey: "spice",
    section: "pantry",
    aliases: [
      "paprika",
      "cumin",
      "turmeric",
      "coriander",
      "chili powder",
      "garam masala",
      "curry powder",
      "cinnamon",
      "nutmeg",
      "oregano dried",
    ],
    keywords: [
      "paprika",
      "cumin",
      "turmeric",
      "coriander",
      "garam masala",
      "curry",
      "cinnamon",
      "nutmeg",
      "spice",
      "powder",
    ],
  },
  {
    canonicalName: "vanilla",
    iconKey: "vanilla",
    section: "pantry",
    aliases: [
      "vanilla extract",
      "vanilla essence",
      "vanilla bean",
      "vanilla bean paste",
      "vanilla powder",
    ],
    keywords: ["vanilla", "vanillin"],
  },
  {
    canonicalName: "lemon",
    iconKey: "lemon",
    section: "produce",
    aliases: ["lime", "lemon juice", "lime juice", "orange", "orange juice", "grapefruit"],
    keywords: ["lemon", "lime", "orange", "grapefruit", "citrus"],
  },
  {
    canonicalName: "apple",
    iconKey: "apple",
    section: "produce",
    aliases: ["apples"],
    keywords: ["apple", "apples"],
  },
  {
    canonicalName: "banana",
    iconKey: "banana",
    section: "produce",
    aliases: ["bananas"],
    keywords: ["banana", "bananas"],
  },
  {
    canonicalName: "berries",
    iconKey: "berry",
    section: "produce",
    aliases: [
      "strawberry",
      "blueberry",
      "raspberry",
      "blackberry",
      "cranberry",
      "mixed berries",
    ],
    keywords: ["berry", "berries", "strawberry", "blueberry", "raspberry", "blackberry", "cranberry"],
  },
  {
    canonicalName: "pineapple",
    iconKey: "pineapple",
    section: "produce",
    aliases: ["pineapple chunks", "crushed pineapple", "pineapple juice"],
    keywords: ["pineapple", "ananas"],
  },
  {
    canonicalName: "mango",
    iconKey: "mango",
    section: "produce",
    aliases: ["mangoes", "ripe mango", "green mango", "dried mango"],
    keywords: ["mango", "mangoes"],
  },
  {
    canonicalName: "pear",
    iconKey: "pear",
    section: "produce",
    aliases: ["pears", "bartlett pear", "bosc pear", "asian pear"],
    keywords: ["pear", "pears"],
  },
  {
    canonicalName: "peach",
    iconKey: "peach",
    section: "produce",
    aliases: ["peaches", "nectarine", "white peach", "yellow peach"],
    keywords: ["peach", "peaches", "nectarine"],
  },
  {
    canonicalName: "cherry",
    iconKey: "cherry",
    section: "produce",
    aliases: ["cherries", "sweet cherries", "sour cherries", "maraschino cherry"],
    keywords: ["cherry", "cherries", "maraschino"],
  },
  {
    canonicalName: "dates",
    iconKey: "date",
    section: "produce",
    aliases: ["date", "medjool dates", "pitted dates", "deglet noor dates"],
    keywords: ["date", "dates", "medjool"],
  },
  {
    canonicalName: "watermelon",
    iconKey: "watermelon",
    section: "produce",
    aliases: ["watermelon cubes", "seedless watermelon", "mini watermelon"],
    keywords: ["watermelon", "seedless watermelon"],
  },
  {
    canonicalName: "kiwi",
    iconKey: "kiwi",
    section: "produce",
    aliases: ["kiwifruit", "gold kiwi", "green kiwi"],
    keywords: ["kiwi", "kiwifruit"],
  },
  {
    canonicalName: "juice",
    iconKey: "juice",
    section: "produce",
    aliases: [
      "fruit juice",
      "vegetable juice",
      "apple juice",
      "grape juice",
      "tomato juice",
    ],
    keywords: ["juice", "fruit juice", "vegetable juice", "grape juice"],
  },
  {
    canonicalName: "egg",
    iconKey: "egg",
    section: "dairy",
    aliases: ["eggs"],
    keywords: ["egg", "eggs"],
  },
  {
    canonicalName: "cream",
    iconKey: "cream",
    section: "dairy",
    aliases: [
      "heavy cream",
      "double cream",
      "light cream",
      "whipping cream",
      "sour cream",
    ],
    keywords: ["cream", "heavy cream", "double cream", "whipping cream"],
  },
  {
    canonicalName: "milk",
    iconKey: "milk",
    section: "dairy",
    aliases: [
      "whole milk",
      "skim milk",
      "almond milk",
      "soy milk",
      "oat milk",
      "coconut milk",
      "evaporated milk",
      "condensed milk",
      "sweetened condensed milk",
      "low fat evaporated milk",
    ],
    keywords: [
      "milk",
      "almond milk",
      "soy milk",
      "oat milk",
      "coconut milk",
      "evaporated milk",
      "condensed milk",
    ],
  },
  {
    canonicalName: "cheese",
    iconKey: "cheese",
    section: "dairy",
    aliases: [
      "mozzarella",
      "parmesan",
      "cheddar",
      "feta",
      "cream cheese",
      "gouda",
      "provolone",
      "ricotta",
      "monterey jack",
      "swiss cheese",
    ],
    keywords: ["cheese", "mozzarella", "parmesan", "cheddar", "feta", "gouda", "provolone", "ricotta"],
  },
  {
    canonicalName: "butter",
    iconKey: "butter",
    section: "dairy",
    aliases: ["unsalted butter", "salted butter", "ghee"],
    keywords: ["butter", "ghee"],
  },
  {
    canonicalName: "yogurt",
    iconKey: "yogurt",
    section: "dairy",
    aliases: ["greek yogurt", "yoghurt", "skyr"],
    keywords: ["yogurt", "yoghurt", "skyr"],
  },
  {
    canonicalName: "duck",
    iconKey: "duck",
    section: "meat",
    aliases: ["duck breast", "duck leg", "duck confit"],
    keywords: ["duck", "duck breast", "duck leg"],
  },
  {
    canonicalName: "turkey",
    iconKey: "turkey",
    section: "meat",
    aliases: [
      "turkey breast",
      "ground turkey",
      "turkey mince",
    ],
    keywords: ["turkey", "ground turkey", "breast"],
  },
  {
    canonicalName: "chicken",
    iconKey: "chicken",
    section: "meat",
    aliases: [
      "chicken breast",
      "chicken thigh",
      "ground chicken",
    ],
    keywords: ["chicken", "breast", "thigh"],
  },
  {
    canonicalName: "beef",
    iconKey: "beef",
    section: "meat",
    aliases: [
      "ground beef",
      "beef steak",
      "sirloin",
      "ribeye",
      "brisket",
      "chuck roast",
      "flank steak",
      "beef mince",
    ],
    keywords: ["beef", "steak", "sirloin", "ribeye", "brisket", "chuck", "flank", "mince"],
  },
  {
    canonicalName: "pork",
    iconKey: "pork",
    section: "meat",
    aliases: [
      "pork chop",
      "ham",
      "prosciutto",
      "chorizo",
      "salami",
      "pancetta",
    ],
    keywords: ["pork", "ham", "prosciutto", "chorizo", "salami", "pancetta"],
  },
  {
    canonicalName: "bacon",
    iconKey: "bacon",
    section: "meat",
    aliases: ["smoked bacon", "streaky bacon", "back bacon", "turkey bacon"],
    keywords: ["bacon", "streaky bacon", "smoked bacon", "turkey bacon"],
  },
  {
    canonicalName: "sausage",
    iconKey: "sausage",
    section: "meat",
    aliases: ["italian sausage", "bratwurst", "andouille", "hot dog", "breakfast sausage"],
    keywords: ["sausage", "italian sausage", "bratwurst", "andouille", "hot dog"],
  },
  {
    canonicalName: "lamb",
    iconKey: "lamb",
    section: "meat",
    aliases: ["lamb chops", "ground lamb", "lamb shoulder", "lamb leg"],
    keywords: ["lamb", "mutton"],
  },
  {
    canonicalName: "cod",
    iconKey: "cod",
    section: "meat",
    aliases: ["cod fillet", "black cod", "atlantic cod"],
    keywords: ["cod", "cod fillet", "atlantic cod"],
  },
  {
    canonicalName: "salmon",
    iconKey: "salmon",
    section: "meat",
    aliases: ["smoked salmon", "salmon fillet", "salmon steak"],
    keywords: ["salmon", "fillet", "smoked salmon"],
  },
  {
    canonicalName: "tuna",
    iconKey: "tuna",
    section: "meat",
    aliases: ["canned tuna", "tuna steak", "albacore tuna"],
    keywords: ["tuna", "albacore", "tuna steak"],
  },
  {
    canonicalName: "fish",
    iconKey: "fish",
    section: "meat",
    aliases: [
      "tilapia",
      "sardine",
      "anchovy",
      "halibut",
      "snapper",
      "mahi mahi",
    ],
    keywords: ["fish", "tilapia", "sardine", "anchovy", "halibut", "snapper"],
  },
  {
    canonicalName: "shrimp",
    iconKey: "shrimp",
    section: "meat",
    aliases: ["prawn", "prawns", "shrimp"],
    keywords: ["shrimp", "prawn", "prawns"],
  },
  {
    canonicalName: "scallop",
    iconKey: "scallop",
    section: "meat",
    aliases: ["scallops", "bay scallops", "sea scallops"],
    keywords: ["scallop", "scallops", "bay scallop", "sea scallop"],
  },
  {
    canonicalName: "squid",
    iconKey: "squid",
    section: "meat",
    aliases: ["calamari", "squid rings", "baby squid"],
    keywords: ["squid", "calamari"],
  },
  {
    canonicalName: "crab",
    iconKey: "crab",
    section: "meat",
    aliases: ["crab meat", "imitation crab", "crab stick"],
    keywords: ["crab", "crabmeat", "surimi"],
  },
  {
    canonicalName: "clam",
    iconKey: "clam",
    section: "meat",
    aliases: ["clams", "mussels", "clam meat"],
    keywords: ["clam", "clams", "mussel", "mussels"],
  },
  {
    canonicalName: "lobster",
    iconKey: "lobster",
    section: "meat",
    aliases: ["lobster tail", "lobster meat"],
    keywords: ["lobster", "langoustine"],
  },
  {
    canonicalName: "octopus",
    iconKey: "octopus",
    section: "meat",
    aliases: ["baby octopus", "squid tentacles", "octopus tentacles"],
    keywords: ["octopus", "tentacle"],
  },
  {
    canonicalName: "edamame",
    iconKey: "edamame",
    section: "frozen",
    aliases: ["shelled edamame", "frozen edamame", "young soybeans"],
    keywords: ["edamame", "soybeans", "young soybeans"],
  },
  {
    canonicalName: "tofu",
    iconKey: "tofu",
    section: "frozen",
    aliases: ["firm tofu", "silken tofu", "tempeh", "seitan"],
    keywords: ["tofu", "tempeh", "seitan"],
  },
  {
    canonicalName: "quinoa",
    iconKey: "quinoa",
    section: "pantry",
    aliases: ["red quinoa", "white quinoa", "tricolor quinoa"],
    keywords: ["quinoa", "tricolor quinoa"],
  },
  {
    canonicalName: "barley",
    iconKey: "barley",
    section: "pantry",
    aliases: ["pearl barley", "hulled barley", "barley grains"],
    keywords: ["barley", "pearl barley", "hulled barley"],
  },
  {
    canonicalName: "lentils",
    iconKey: "lentil",
    section: "pantry",
    aliases: ["lentil", "red lentils", "green lentils", "brown lentils"],
    keywords: ["lentil", "lentils", "red lentils", "green lentils"],
  },
  {
    canonicalName: "chickpeas",
    iconKey: "chickpea",
    section: "pantry",
    aliases: ["chickpea", "garbanzo beans", "cooked chickpeas"],
    keywords: ["chickpea", "chickpeas", "garbanzo"],
  },
  {
    canonicalName: "rice",
    iconKey: "rice",
    section: "pantry",
    aliases: [
      "jasmine rice",
      "basmati rice",
      "brown rice",
      "sushi rice",
      "arborio rice",
      "wild rice",
      "quinoa",
      "couscous",
    ],
    keywords: ["rice", "jasmine", "basmati", "sushi rice", "arborio", "wild rice", "quinoa", "couscous"],
  },
  {
    canonicalName: "oats",
    iconKey: "oat",
    section: "pantry",
    aliases: ["rolled oats", "quick oats", "steel cut oats", "oatmeal"],
    keywords: ["oat", "oats", "oatmeal", "rolled oats"],
  },
  {
    canonicalName: "pasta",
    iconKey: "pasta",
    section: "pantry",
    aliases: [
      "spaghetti",
      "penne",
      "macaroni",
      "fettuccine",
      "linguine",
      "rigatoni",
      "fusilli",
      "farfalle",
      "ravioli",
      "tortellini",
      "lasagna sheets",
    ],
    keywords: ["pasta", "spaghetti", "penne", "macaroni", "fettuccine", "linguine", "rigatoni", "fusilli", "farfalle", "ravioli", "tortellini", "lasagna"],
  },
  {
    canonicalName: "noodles",
    iconKey: "noodle",
    section: "pantry",
    aliases: ["ramen", "udon", "rice noodles", "egg noodles", "soba", "vermicelli", "pho noodles"],
    keywords: ["noodle", "noodles", "ramen", "udon", "soba", "vermicelli", "pho"],
  },
  {
    canonicalName: "bread",
    iconKey: "bread",
    section: "bakery",
    aliases: ["bagel", "bun", "toast", "breadcrumbs", "tortilla", "pita", "naan", "croissant"],
    keywords: ["bread", "bagel", "bun", "toast", "breadcrumb", "tortilla", "pita", "naan", "croissant"],
  },
  {
    canonicalName: "flour",
    iconKey: "flour",
    section: "pantry",
    aliases: ["all purpose flour", "whole wheat flour", "almond flour", "corn flour", "cornstarch", "rice flour"],
    keywords: ["flour", "wheat", "corn flour", "cornstarch", "rice flour"],
  },
  {
    canonicalName: "beans",
    iconKey: "bean",
    section: "pantry",
    aliases: [
      "black beans",
      "kidney beans",
      "lentils",
      "chickpeas",
      "cannellini beans",
      "pinto beans",
    ],
    keywords: ["bean", "beans", "lentil", "lentils", "chickpea", "cannellini", "pinto"],
  },
  {
    canonicalName: "nuts",
    iconKey: "nut",
    section: "pantry",
    aliases: [
      "almonds",
      "walnuts",
      "cashews",
      "peanuts",
      "pistachios",
      "pecans",
      "hazelnuts",
      "sunflower seeds",
      "pumpkin seeds",
      "chia seeds",
    ],
    keywords: ["nut", "nuts", "almond", "walnut", "cashew", "peanut", "pistachio", "pecan", "hazelnut", "seed"],
  },
  {
    canonicalName: "peanut butter",
    iconKey: "peanutbutter",
    section: "pantry",
    aliases: ["nut butter", "almond butter", "cashew butter"],
    keywords: ["peanut butter", "nut butter"],
  },
  {
    canonicalName: "chocolate",
    iconKey: "chocolate",
    section: "pantry",
    aliases: [
      "dark chocolate",
      "milk chocolate",
      "white chocolate",
      "cocoa powder",
      "cacao powder",
      "chocolate chips",
    ],
    keywords: ["chocolate", "cocoa", "cacao", "choc chip"],
  },
  {
    canonicalName: "gelatin",
    iconKey: "gelatin",
    section: "pantry",
    aliases: [
      "gelatine",
      "gelatin powder",
      "gelatine powder",
      "agar agar",
      "jelly powder",
    ],
    keywords: ["gelatin", "gelatine", "agar", "jelly"],
  },
  {
    canonicalName: "baking soda",
    iconKey: "bakingsoda",
    section: "pantry",
    aliases: [
      "bicarbonate of soda",
      "baking soda",
      "bicarb soda",
      "sodium bicarbonate",
    ],
    keywords: ["soda", "bicarbonate", "bicarb"],
  },
  {
    canonicalName: "baking powder",
    iconKey: "bakingpowder",
    section: "pantry",
    aliases: [
      "baking powder",
      "double acting baking powder",
      "double-acting baking powder",
      "leavening powder",
    ],
    keywords: ["leavening", "baking powder"],
  },
  {
    canonicalName: "syrup",
    iconKey: "syrup",
    section: "pantry",
    aliases: ["maple syrup", "corn syrup", "golden syrup", "simple syrup"],
    keywords: ["syrup", "maple", "molasses"],
  },
  {
    canonicalName: "honey",
    iconKey: "honey",
    section: "pantry",
    aliases: ["raw honey", "manuka honey", "wildflower honey"],
    keywords: ["honey", "raw honey", "manuka honey"],
  },
  {
    canonicalName: "water",
    iconKey: "water",
    section: "pantry",
    aliases: [
      "hot water",
      "cold water",
      "drinking water",
      "mineral water",
      "sparkling water",
    ],
    keywords: ["water", "mineral water", "sparkling water"],
  },
  {
    canonicalName: "ice",
    iconKey: "ice",
    section: "frozen",
    aliases: ["ice cube", "ice cubes", "crushed ice"],
    keywords: ["ice", "ice cube", "crushed ice"],
  },
  {
    canonicalName: "wine",
    iconKey: "wine",
    section: "pantry",
    aliases: ["red wine", "white wine", "cooking wine", "rice wine"],
    keywords: ["wine", "red wine", "white wine", "cooking wine"],
  },
  {
    canonicalName: "beer",
    iconKey: "beer",
    section: "pantry",
    aliases: ["lager", "ale", "stout", "pilsner", "dark beer"],
    keywords: ["beer", "lager", "ale", "stout", "pilsner"],
  },
  {
    canonicalName: "coffee",
    iconKey: "coffee",
    section: "pantry",
    aliases: ["coffee beans", "ground coffee", "instant coffee", "espresso powder"],
    keywords: ["coffee", "espresso"],
  },
  {
    canonicalName: "tea",
    iconKey: "tea",
    section: "pantry",
    aliases: ["green tea", "black tea", "matcha", "tea bags", "herbal tea"],
    keywords: ["tea", "matcha"],
  },
  {
    canonicalName: "yeast",
    iconKey: "yeast",
    section: "pantry",
    aliases: ["active dry yeast", "instant yeast", "nutritional yeast", "baker's yeast"],
    keywords: ["yeast", "leavening"],
  },
  {
    canonicalName: "broth",
    iconKey: "broth",
    section: "pantry",
    aliases: [
      "chicken broth",
      "beef broth",
      "vegetable broth",
      "chicken stock",
      "beef stock",
      "vegetable stock",
      "bouillon",
    ],
    keywords: ["broth", "stock", "bouillon"],
  },
  {
    canonicalName: "seaweed",
    iconKey: "seaweed",
    section: "pantry",
    aliases: ["nori", "kombu", "wakame", "dried seaweed"],
    keywords: ["seaweed", "nori", "kombu", "wakame"],
  },
  {
    canonicalName: "mayonnaise",
    iconKey: "mayonnaise",
    section: "pantry",
    aliases: ["mayo", "vegan mayo", "aioli"],
    keywords: ["mayonnaise", "mayo", "aioli"],
  },
  {
    canonicalName: "mustard",
    iconKey: "mustard",
    section: "pantry",
    aliases: ["dijon mustard", "yellow mustard", "whole grain mustard"],
    keywords: ["mustard", "dijon"],
  },
  {
    canonicalName: "ketchup",
    iconKey: "ketchup",
    section: "pantry",
    aliases: ["tomato ketchup", "catsup"],
    keywords: ["ketchup", "catsup"],
  },
  {
    canonicalName: "vinegar",
    iconKey: "vinegar",
    section: "pantry",
    aliases: ["apple cider vinegar", "balsamic vinegar", "rice vinegar", "white vinegar"],
    keywords: ["vinegar", "balsamic", "cider vinegar", "rice vinegar"],
  },
  {
    canonicalName: "oil",
    iconKey: "oil",
    section: "pantry",
    aliases: ["olive oil", "canola oil", "vegetable oil", "sesame oil", "avocado oil", "coconut oil", "sunflower oil"],
    keywords: ["oil", "olive", "canola", "sesame", "avocado oil", "coconut oil", "sunflower oil"],
  },
  {
    canonicalName: "sugar",
    iconKey: "sugar",
    section: "pantry",
    aliases: ["brown sugar", "powdered sugar", "maple syrup", "caster sugar", "icing sugar", "agave", "molasses"],
    keywords: ["sugar", "syrup", "agave", "molasses"],
  },
  {
    canonicalName: "salt",
    iconKey: "salt",
    section: "pantry",
    aliases: ["sea salt", "kosher salt", "table salt", "pink salt"],
    keywords: ["salt", "sea salt", "kosher salt", "table salt"],
  },
  {
    canonicalName: "soy sauce",
    iconKey: "soy",
    section: "pantry",
    aliases: ["tamari", "shoyu", "light soy sauce", "dark soy sauce", "coconut aminos"],
    keywords: ["soy sauce", "tamari", "shoyu", "coconut aminos"],
  },
  {
    canonicalName: "jam",
    iconKey: "jam",
    section: "pantry",
    aliases: ["jelly", "fruit preserve", "marmalade", "strawberry jam", "grape jelly"],
    keywords: ["jam", "jelly", "preserve", "marmalade"],
  },
  {
    canonicalName: "sauce",
    iconKey: "sauce",
    section: "pantry",
    aliases: [
      "tomato sauce",
      "hot sauce",
      "ketchup",
      "mustard",
      "mayonnaise",
      "mayo",
      "bbq sauce",
      "fish sauce",
      "oyster sauce",
      "pesto",
      "salsa",
      "curry paste",
    ],
    keywords: ["sauce", "ketchup", "mustard", "vinegar", "paste", "mayo", "mayonnaise", "bbq", "pesto", "salsa"],
  },
];

const SEAFOOD_CANONICAL_NAMES = new Set([
  "cod",
  "salmon",
  "tuna",
  "fish",
  "shrimp",
  "scallop",
  "squid",
  "crab",
  "clam",
  "lobster",
  "octopus",
]);

const SEASONING_CANONICAL_NAMES = new Set([
  "herbs",
  "spice",
  "vanilla",
  "mustard",
  "ketchup",
  "vinegar",
  "oil",
  "sugar",
  "salt",
  "soy sauce",
  "sauce",
]);

function resolveCatalogSection(entry: IngredientCatalogEntry): GrocerySection {
  if (SEAFOOD_CANONICAL_NAMES.has(entry.canonicalName)) {
    return "seafood";
  }
  if (SEASONING_CANONICAL_NAMES.has(entry.canonicalName)) {
    return "seasoning";
  }
  return entry.section;
}

export function listIngredientCatalog(): ReadonlyArray<IngredientCatalogSnapshotEntry> {
  return CATALOG.map((entry) => ({
    canonicalName: entry.canonicalName,
    iconKey: entry.iconKey,
    section: resolveCatalogSection(entry),
    aliases: entry.aliases,
    keywords: entry.keywords,
  }));
}

const LOOKUP = new Map<
  string,
  { entry: IngredientCatalogEntry; source: "exact" | "alias" }
>();

for (const entry of CATALOG) {
  LOOKUP.set(normalizePhrase(entry.canonicalName), { entry, source: "exact" });
  for (const alias of entry.aliases) {
    const normalizedAlias = normalizePhrase(alias);
    if (!LOOKUP.has(normalizedAlias)) {
      LOOKUP.set(normalizedAlias, { entry, source: "alias" });
    }
  }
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

interface NormalizeOptions {
  readonly stripParentheses?: boolean;
}

interface IngredientNameSegments {
  readonly main: string;
  readonly notes: string;
  readonly full: string;
}

interface PreparedCatalogEntry {
  readonly entry: IngredientCatalogEntry;
  readonly keywordTokenSet: ReadonlySet<string>;
  readonly keywordPhrases: ReadonlyArray<ReadonlyArray<string>>;
}

interface TokenMatchResult {
  readonly entry: IngredientCatalogEntry;
  readonly score: number;
  readonly hits: number;
  readonly phraseHits: number;
}

type ClassificationStage = "main" | "notes" | "full";

const NOTE_SEPARATOR_REGEX = /[,;]|(?:\s-\s)/;

function normalizePhrase(value: string, options: NormalizeOptions = {}): string {
  const stripParentheses = options.stripParentheses ?? true;
  let normalized = value.toLowerCase();
  if (stripParentheses) {
    normalized = normalized.replace(/\([^)]*\)/g, " ");
  }

  return normalized
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => singularizeToken(token))
    .join(" ")
    .trim();
}

function tokenizeIngredientName(name: string, options: NormalizeOptions = {}): Array<string> {
  return normalizePhrase(name, options)
    .split(/\s+/)
    .filter((token) => token.length > 1 && !DESCRIPTOR_TOKENS.has(token));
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

function segmentIngredientName(name: string): IngredientNameSegments {
  const compact = name.toLowerCase().replace(/\s+/g, " ").trim();
  if (!compact) {
    return {
      main: "",
      notes: "",
      full: "",
    };
  }

  const parentheticalNotes = Array.from(compact.matchAll(/\(([^)]*)\)/g))
    .map((match) => match[1]?.trim() ?? "")
    .filter((note) => note.length > 0);

  const withoutParentheses = compact.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  const chunks = withoutParentheses
    .split(NOTE_SEPARATOR_REGEX)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 0);

  const [main, ...trailingNotes] = chunks;
  const notes = [...parentheticalNotes, ...trailingNotes].join(" ").trim();

  return {
    main: main ?? withoutParentheses,
    notes,
    full: compact,
  };
}

const PREPARED_CATALOG: ReadonlyArray<PreparedCatalogEntry> = CATALOG.map((entry) => ({
  entry,
  keywordTokenSet: new Set(entry.keywords.flatMap((keyword) => tokenizeIngredientName(keyword))),
  keywordPhrases: entry.keywords
    .map((keyword) => normalizePhrase(keyword).split(/\s+/).filter(Boolean))
    .filter((tokens) => tokens.length > 0),
}));

function findBestTokenMatch(tokens: ReadonlyArray<string>): TokenMatchResult | null {
  let bestMatch: TokenMatchResult | null = null;

  for (const entry of PREPARED_CATALOG) {
    const tokenHits = tokens.filter((token) => entry.keywordTokenSet.has(token)).length;
    let phraseHits = 0;

    for (const phraseTokens of entry.keywordPhrases) {
      if (containsPhrase(tokens, phraseTokens)) {
        phraseHits += 1;
      }
    }

    const hits = tokenHits + phraseHits;
    if (hits === 0) {
      continue;
    }

    const score =
      tokenHits / Math.max(entry.keywordTokenSet.size, tokens.length) +
      phraseHits * 0.05;

    const isBetter =
      bestMatch === null ||
      score > bestMatch.score ||
      (score === bestMatch.score && hits > bestMatch.hits) ||
      (score === bestMatch.score &&
        hits === bestMatch.hits &&
        phraseHits > bestMatch.phraseHits);

    if (isBetter) {
      bestMatch = {
        entry: entry.entry,
        score,
        hits,
        phraseHits,
      };
    }
  }

  return bestMatch;
}

function applyStageConfidence(baseConfidence: number, stage: ClassificationStage): number {
  if (stage === "notes") {
    return Math.max(0.35, baseConfidence - 0.08);
  }

  if (stage === "full") {
    return Math.max(0.35, baseConfidence - 0.03);
  }

  return baseConfidence;
}

function fromCatalogEntry(
  entry: IngredientCatalogEntry,
  classificationSource: IngredientClassificationSource,
  confidence: number
): ClassifiedIngredientFields {
  return {
    normalizedName: entry.canonicalName,
    iconKey: entry.iconKey,
    section: resolveCatalogSection(entry),
    classificationSource,
    classificationConfidence: confidence,
  };
}

function classifyIngredientSegment(
  value: string,
  stage: ClassificationStage
): ClassifiedIngredientFields | null {
  const normalized = normalizePhrase(value, { stripParentheses: false });
  if (!normalized) {
    return null;
  }

  const lookupHit = LOOKUP.get(normalized);
  if (lookupHit) {
    const source = lookupHit.source === "exact" ? "exact" : "alias";
    const confidence = source === "exact" ? 0.99 : 0.92;
    return fromCatalogEntry(lookupHit.entry, source, applyStageConfidence(confidence, stage));
  }

  const tokens = tokenizeIngredientName(value, { stripParentheses: false });
  if (tokens.length === 0) {
    return null;
  }

  const bestMatch = findBestTokenMatch(tokens);
  if (!bestMatch || bestMatch.score < 0.2) {
    return null;
  }

  const confidence = Math.min(0.88, 0.5 + bestMatch.score * 0.45);
  return fromCatalogEntry(bestMatch.entry, "token", applyStageConfidence(confidence, stage));
}

function classifyIngredientName(name: string): ClassifiedIngredientFields {
  const segments = segmentIngredientName(name);

  const mainMatch = classifyIngredientSegment(segments.main, "main");
  if (mainMatch) {
    return mainMatch;
  }

  const notesMatch = classifyIngredientSegment(segments.notes, "notes");
  if (notesMatch) {
    return notesMatch;
  }

  const fullMatch = classifyIngredientSegment(segments.full, "full");
  if (fullMatch) {
    return fullMatch;
  }

  const normalized = normalizePhrase(name, { stripParentheses: false });
  if (!normalized) {
    return {
      normalizedName: "unknown ingredient",
      iconKey: "other",
      section: "uncategorized",
      classificationSource: "fallback",
      classificationConfidence: 0.2,
    };
  }

  return {
    normalizedName: normalized,
    iconKey: "other",
    section: "uncategorized",
    classificationSource: "fallback",
    classificationConfidence: 0.25,
  };
}

export function classifyIngredientNameForCatalog(name: string): IngredientClassificationResult {
  const classified = classifyIngredientName(name);
  return {
    normalizedName: classified.normalizedName,
    iconKey: classified.iconKey,
    section: classified.section,
    classificationSource: classified.classificationSource,
    classificationConfidence: classified.classificationConfidence,
  };
}

interface CatalogMatch {
  readonly matchSource: IngredientCatalogSuggestion["matchSource"];
  readonly matchText: string;
  readonly score: number;
}

function findCatalogMatch(
  query: string,
  queryTokens: ReadonlyArray<string>,
  candidate: string,
  isAlias: boolean
): CatalogMatch | null {
  const normalizedCandidate = normalizePhrase(candidate);
  if (!normalizedCandidate) {
    return null;
  }

  const tokenPrefixNeedle = queryTokens[0];
  const candidateTokens = normalizedCandidate.split(/\s+/).filter(Boolean);

  if (normalizedCandidate.startsWith(query)) {
    return {
      matchSource: isAlias ? "alias_prefix" : "canonical_prefix",
      matchText: candidate,
      score: (isAlias ? 350 : 500) - Math.min(normalizedCandidate.length, 80),
    };
  }

  if (
    tokenPrefixNeedle &&
    tokenPrefixNeedle.length >= 2 &&
    candidateTokens.some((token) => token.startsWith(tokenPrefixNeedle))
  ) {
    return {
      matchSource: "token_prefix",
      matchText: candidate,
      score: (isAlias ? 270 : 330) - Math.min(normalizedCandidate.length, 80),
    };
  }

  if (normalizedCandidate.includes(query)) {
    return {
      matchSource: isAlias ? "alias_substring" : "canonical_substring",
      matchText: candidate,
      score: (isAlias ? 210 : 260) - Math.min(normalizedCandidate.length, 80),
    };
  }

  return null;
}

export function searchIngredientCatalog(
  rawQuery: string,
  rawLimit = 20
): ReadonlyArray<IngredientCatalogSuggestion> {
  const limit = Math.max(1, Math.min(rawLimit, 50));
  const query = normalizePhrase(rawQuery);
  if (!query) {
    return listIngredientCatalog()
      .slice(0, limit)
      .map((entry) => ({
        canonicalName: entry.canonicalName,
        iconKey: entry.iconKey,
        section: entry.section,
        aliases: entry.aliases,
        matchSource: "canonical_prefix",
        matchText: entry.canonicalName,
      }));
  }

  const queryTokens = query.split(/\s+/).filter(Boolean);

  const matches = CATALOG.map((entry) => {
    const candidates = [
      findCatalogMatch(query, queryTokens, entry.canonicalName, false),
      ...entry.aliases.map((alias) => findCatalogMatch(query, queryTokens, alias, true)),
    ].filter((candidate): candidate is CatalogMatch => Boolean(candidate));

    if (candidates.length === 0) {
      return null;
    }

    const best = candidates.reduce((accumulator, current) =>
      current.score > accumulator.score ? current : accumulator
    );

    return {
      canonicalName: entry.canonicalName,
      iconKey: entry.iconKey,
      section: resolveCatalogSection(entry),
      aliases: entry.aliases,
      matchSource: best.matchSource,
      matchText: best.matchText,
      score: best.score,
    };
  }).filter(
    (
      candidate
    ): candidate is IngredientCatalogSuggestion & {
      readonly score: number;
    } => Boolean(candidate)
  );

  return matches
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.canonicalName.localeCompare(right.canonicalName)
    )
    .slice(0, limit)
    .map(({ score: _score, ...suggestion }) => suggestion);
}

function classifyIngredient(ingredient: RecipeIngredient): RecipeIngredient {
  const normalizedIngredientName =
    normalizeIngredientTextCanonical(ingredient.name) || ingredient.name.trim();
  const classified = classifyIngredientName(normalizedIngredientName);
  return {
    ...ingredient,
    name: normalizedIngredientName,
    normalizedName: classified.normalizedName,
    iconKey: classified.iconKey,
    section: classified.section,
    classificationConfidence: classified.classificationConfidence,
    classificationSource: classified.classificationSource,
  };
}

export const IngredientClassifierLive = Layer.succeed(IngredientClassifier, {
  classifyIngredient: (ingredient) => Effect.succeed(classifyIngredient(ingredient)),
  classifyIngredients: (ingredients) =>
    Effect.succeed(ingredients.map((ingredient) => classifyIngredient(ingredient))),
});
