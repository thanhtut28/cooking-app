type MacroKey = "protein" | "carbs" | "fat";

export type MacroBalanceLabel =
  | "No Data"
  | "Balanced"
  | "High Protein"
  | "High Fat"
  | "High Carbs";

export interface MacroBalanceInput {
  proteinG: number;
  carbsG: number;
  fatG: number;
}

const HIGH_MACRO_THRESHOLDS: Readonly<Record<MacroKey, number>> = {
  protein: 0.35,
  fat: 0.45,
  carbs: 0.55,
};

const MACRO_BALANCE_LABELS: Readonly<Record<MacroKey, MacroBalanceLabel>> = {
  protein: "High Protein",
  fat: "High Fat",
  carbs: "High Carbs",
};

const PERCENTAGE_TIE_EPSILON = 0.0001;

export function getMacroBalanceLabel({
  proteinG,
  carbsG,
  fatG,
}: MacroBalanceInput): MacroBalanceLabel {
  const safeProteinG = Math.max(proteinG, 0);
  const safeCarbsG = Math.max(carbsG, 0);
  const safeFatG = Math.max(fatG, 0);

  const totalMacroCalories = safeProteinG * 4 + safeCarbsG * 4 + safeFatG * 9;
  if (totalMacroCalories <= 0) {
    return "No Data";
  }

  const macroPercentages: Readonly<Record<MacroKey, number>> = {
    protein: (safeProteinG * 4) / totalMacroCalories,
    carbs: (safeCarbsG * 4) / totalMacroCalories,
    fat: (safeFatG * 9) / totalMacroCalories,
  };

  const macroEntries = Object.entries(macroPercentages) as Array<[MacroKey, number]>;
  const highestPercentage = Math.max(...macroEntries.map(([, percentage]) => percentage));
  const dominantMacros = macroEntries.filter(
    ([, percentage]) => Math.abs(percentage - highestPercentage) <= PERCENTAGE_TIE_EPSILON
  );

  if (dominantMacros.length !== 1) {
    return "Balanced";
  }

  const [dominantMacro, dominantPercentage] = dominantMacros[0];
  if (dominantPercentage > HIGH_MACRO_THRESHOLDS[dominantMacro]) {
    return MACRO_BALANCE_LABELS[dominantMacro];
  }

  return "Balanced";
}
