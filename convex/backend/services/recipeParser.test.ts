import { Effect } from "effect";
import { describe, expect, it } from "vitest";

import { RecipeParser, RecipeParserLive } from "./recipeParser";

async function parseWithLiveParser(html: string, sourceUrl = "https://example.com/recipe") {
  return Effect.runPromise(
    Effect.flatMap(RecipeParser, (service) => service.parseFromHtml(html, sourceUrl)).pipe(
      Effect.provide(RecipeParserLive)
    )
  );
}

function buildJsonLdRecipeHtml(
  recipeInstructions: unknown,
  recipeIngredient: unknown = ["1 tbsp olive oil"]
): string {
  return `
  <html>
    <head>
      <script type="application/ld+json">
        ${JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Recipe",
          name: "Timer Pasta",
          description: "Fast recipe",
          recipeIngredient,
          recipeInstructions,
          cookTime: "PT15M",
          recipeYield: "2 servings",
        })}
      </script>
    </head>
    <body></body>
  </html>
  `;
}

describe("RecipeParserLive smart timer detection", () => {
  it("detects explicit minute durations in instruction text", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml(["Boild for 15 minutes."])
    );

    expect(parsed.steps[0]).toEqual({
      instruction: "Boild for 15 minutes.",
      durationSeconds: 900,
    });
  });

  it("detects combined hour and minute durations", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml(["Simmer for 1 hour 30 min."])
    );

    expect(parsed.steps[0]?.durationSeconds).toBe(5400);
  });

  it("uses the upper bound for ranges", async () => {
    const parsedHyphen = await parseWithLiveParser(
      buildJsonLdRecipeHtml(["Bake for 10-15 minutes."])
    );
    const parsedTo = await parseWithLiveParser(
      buildJsonLdRecipeHtml(["Bake for 10 to 15 min."])
    );

    expect(parsedHyphen.steps[0]?.durationSeconds).toBe(900);
    expect(parsedTo.steps[0]?.durationSeconds).toBe(900);
  });

  it("detects seconds-based durations", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml(["Rest for 45 seconds before serving."])
    );

    expect(parsed.steps[0]?.durationSeconds).toBe(45);
  });

  it("prefers structured step duration over text inference", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml([
        {
          "@type": "HowToStep",
          text: "Boil for 15 minutes.",
          duration: "PT20M",
        },
      ])
    );

    expect(parsed.steps[0]).toEqual({
      instruction: "Boil for 15 minutes.",
      durationSeconds: 1200,
    });
  });

  it("falls back to text inference when structured duration is invalid", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml([
        {
          "@type": "HowToStep",
          text: "Simmer for 12 min.",
          duration: "12 minutes",
        },
      ])
    );

    expect(parsed.steps[0]).toEqual({
      instruction: "Simmer for 12 min.",
      durationSeconds: 720,
    });
  });

  it("keeps duration undefined when no explicit time is present", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml(["Stir until fragrant and glossy."])
    );

    expect(parsed.steps[0]).toEqual({
      instruction: "Stir until fragrant and glossy.",
    });
  });

  it("applies timer inference in heuristic HTML parsing path", async () => {
    const html = `
      <html>
        <head><title>Heuristic Soup</title></head>
        <body>
          <h1>Heuristic Soup</h1>
          <ul class="ingredients">
            <li>1 cup water</li>
          </ul>
          <ol class="steps">
            <li>Boil for 15 minutes before serving.</li>
          </ol>
        </body>
      </html>
    `;

    const parsed = await parseWithLiveParser(html, "https://example.com/heuristic");

    expect(parsed.sourceUrl).toBe("https://example.com/heuristic");
    expect(parsed.steps[0]).toEqual({
      instruction: "Boil for 15 minutes before serving.",
      durationSeconds: 900,
    });
  });

  it("sanitizes heuristic step text before duration inference", async () => {
    const html = `
      <html>
        <head><title>Heuristic Saute</title></head>
        <body>
          <h1>Heuristic Saute</h1>
          <ul class="ingredients">
            <li>1 cup water</li>
          </ul>
          <ol class="steps">
            <li>Saute&nbsp;onions for 5 minutes &amp; serve.</li>
          </ol>
        </body>
      </html>
    `;

    const parsed = await parseWithLiveParser(html);

    expect(parsed.steps).toHaveLength(1);
    expect(parsed.steps[0]).toEqual({
      instruction: "Saute onions for 5 minutes & serve.",
      durationSeconds: 300,
    });
  });

  it("parses nested HowToSection and itemListElement instructions", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml([
        {
          "@type": "HowToSection",
          name: "Sauce",
          itemListElement: [
            { "@type": "HowToStep", text: "Simmer the sauce for 10 minutes." },
            { "@type": "HowToStep", text: "Serve warm." },
          ],
        },
      ])
    );

    expect(parsed.steps).toHaveLength(2);
    expect(parsed.steps[0]).toEqual({
      instruction: "Simmer the sauce for 10 minutes.",
      durationSeconds: 600,
    });
    expect(parsed.steps[1]).toEqual({
      instruction: "Serve warm.",
    });
  });

  it("splits numbered instructions from a single paragraph", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml(
        "1. Preheat the oven to 425F. 2. Mix flour and eggs. 3. Bake for 20 minutes."
      )
    );

    expect(parsed.steps).toHaveLength(3);
    expect(parsed.steps[0]?.instruction).toBe("Preheat the oven to 425F.");
    expect(parsed.steps[1]?.instruction).toBe("Mix flour and eggs.");
    expect(parsed.steps[2]).toEqual({
      instruction: "Bake for 20 minutes.",
      durationSeconds: 1200,
    });
  });

  it("splits bulleted instructions in a single block", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml("• Chop onions • Saute onions for 5 minutes • Serve")
    );

    expect(parsed.steps).toHaveLength(3);
    expect(parsed.steps[0]).toEqual({ instruction: "Chop onions" });
    expect(parsed.steps[1]).toEqual({
      instruction: "Saute onions for 5 minutes",
      durationSeconds: 300,
    });
    expect(parsed.steps[2]).toEqual({ instruction: "Serve" });
  });

  it("dedupes steps with equivalent entity and spacing variants", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml([
        "Saute onions.",
        "Saute&nbsp;onions.",
        "Saute   onions.",
      ])
    );

    expect(parsed.steps).toHaveLength(1);
    expect(parsed.steps[0]).toEqual({ instruction: "Saute onions." });
  });

  it("selects the most complete recipe candidate when multiple nodes are present", async () => {
    const html = `
      <html>
        <head>
          <script type="application/ld+json">
            ${JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Recipe",
                name: "Shallow Recipe",
                recipeIngredient: ["1 cup water"],
                recipeInstructions: ["Boil water."],
              },
              {
                "@context": "https://schema.org",
                "@type": "Recipe",
                name: "Detailed Recipe",
                description: "A fuller candidate",
                image: "https://example.com/image.jpg",
                cookTime: "PT40M",
                recipeIngredient: [
                  "1 cup water",
                  "2 tbsp oil",
                  "1 tsp salt",
                ],
                recipeInstructions: [
                  "Heat the oil in a pan.",
                  "Add water and bring to a boil.",
                  "Simmer for 10 minutes.",
                  "Serve warm.",
                ],
              },
            ])}
          </script>
        </head>
        <body></body>
      </html>
    `;

    const parsed = await parseWithLiveParser(html);

    expect(parsed.title).toBe("Detailed Recipe");
    expect(parsed.ingredients).toHaveLength(3);
    expect(parsed.steps).toHaveLength(4);
  });

  it("normalizes malformed bracket punctuation in ingredient extraction", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml(["Mix and serve."], [
        "1 tsp paprika (, regular/sweet (or smoky))",
        "1/2 tsp garlic powder ((or more galic))",
      ])
    );

    expect(parsed.ingredients[0]).toEqual({
      quantity: "1",
      unit: "tsp",
      name: "paprika regular/sweet (or smoky)",
    });
    expect(parsed.ingredients[1]).toEqual({
      quantity: "1/2",
      unit: "tsp",
      name: "garlic powder (or more galic)",
    });
  });

  it("cleans html entities and parses dotted units with leading optional notes", async () => {
    const parsed = await parseWithLiveParser(
      buildJsonLdRecipeHtml(["Mix and serve."], [
        "1 tbsp. (or more) &nbsp; vegetable oil",
      ])
    );

    expect(parsed.ingredients[0]).toEqual({
      quantity: "1",
      unit: "tbsp",
      name: "vegetable oil (or more)",
    });
  });
});
