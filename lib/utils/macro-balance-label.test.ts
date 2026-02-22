import { describe, expect, it } from "vitest";

import { getMacroBalanceLabel } from "./macro-balance-label";

describe("getMacroBalanceLabel", () => {
  it("returns No Data when all macro inputs are zero", () => {
    expect(
      getMacroBalanceLabel({
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
      })
    ).toBe("No Data");
  });

  it("clamps negative values and returns No Data when no positive macros remain", () => {
    expect(
      getMacroBalanceLabel({
        proteinG: -12,
        carbsG: -3,
        fatG: -1,
      })
    ).toBe("No Data");
  });

  it("returns High Protein when protein is dominant and above threshold", () => {
    expect(
      getMacroBalanceLabel({
        proteinG: 50,
        carbsG: 20,
        fatG: 5,
      })
    ).toBe("High Protein");
  });

  it("returns High Fat when fat is dominant and above threshold", () => {
    expect(
      getMacroBalanceLabel({
        proteinG: 20,
        carbsG: 20,
        fatG: 20,
      })
    ).toBe("High Fat");
  });

  it("returns High Carbs when carbs are dominant and above threshold", () => {
    expect(
      getMacroBalanceLabel({
        proteinG: 10,
        carbsG: 80,
        fatG: 5,
      })
    ).toBe("High Carbs");
  });

  it("returns Balanced when dominant macro does not exceed its threshold", () => {
    expect(
      getMacroBalanceLabel({
        proteinG: 15,
        carbsG: 14,
        fatG: 9,
      })
    ).toBe("Balanced");
  });

  it("returns High Fat when both fat and protein are high but fat is dominant", () => {
    expect(
      getMacroBalanceLabel({
        proteinG: 35,
        carbsG: 15,
        fatG: 22,
      })
    ).toBe("High Fat");
  });

  it("returns Balanced for an exact tie between top macro percentages", () => {
    expect(
      getMacroBalanceLabel({
        proteinG: 45,
        carbsG: 0,
        fatG: 20,
      })
    ).toBe("Balanced");
  });
});
