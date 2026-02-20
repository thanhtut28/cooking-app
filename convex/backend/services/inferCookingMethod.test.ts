import { describe, expect, it } from "vitest";

import { inferCookingMethod } from "../../../lib/utils/infer-cooking-method";

describe("inferCookingMethod", () => {
  it("classifies expanded cooking methods", () => {
    expect(inferCookingMethod("Roast the carrots at 425F for 25 minutes.").method).toBe(
      "roasting"
    );
    expect(inferCookingMethod("Braise the short ribs for 2 hours.").method).toBe("braising");
    expect(inferCookingMethod("Poach the eggs for 3 minutes.").method).toBe("poaching");
    expect(inferCookingMethod("Marinate chicken in yogurt overnight.").method).toBe(
      "marinating"
    );
    expect(inferCookingMethod("Let the steak rest for 10 minutes before slicing.").method).toBe(
      "resting"
    );
    expect(
      inferCookingMethod("Pressure cook the beans for 30 minutes in the Instant Pot.").method
    ).toBe("pressure-cooking");
    expect(inferCookingMethod("Slow cook the chili on low for 6 hours.").method).toBe(
      "slow-cooking"
    );
  });

  it("prefers simmering over boiling in ambiguous low-heat instructions", () => {
    const result = inferCookingMethod("Simmer the sauce over low heat for 15 minutes.");
    expect(result.method).toBe("simmering");
    expect(result.matchedKeywords).toContain("simmer");
  });

  it("falls back to generic when no known method keywords are present", () => {
    const result = inferCookingMethod("Adjust seasoning to taste and enjoy.");
    expect(result.method).toBe("generic");
    expect(result.confidence).toBe("low");
  });

  it("classifies operational cooking instructions from imported steps", () => {
    expect(inferCookingMethod("Turn chicken so skin side is down").method).toBe(
      "mixing"
    );
    expect(
      inferCookingMethod("Scatter over half the onion then half the coriander").method
    ).toBe("mixing");
    expect(inferCookingMethod("Remove lid").method).toBe("steaming");
    expect(inferCookingMethod("Remove from heat").method).toBe("resting");
    expect(
      inferCookingMethod(
        "Place pot with checiken in it onto a storve over meidum heat"
      ).method
    ).toBe("simmering");
    expect(inferCookingMethod("place in a bowl, leave for 10 minutes").method).toBe(
      "resting"
    );
  });
});
