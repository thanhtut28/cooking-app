import { z } from "zod";

export const openAiPassOneSchema = z.object({
  openingLine: z.string(),
  completionLine: z.string(),
  stepNarratives: z.array(
    z.object({
      stepIndex: z.number(),
      assistantInstruction: z.string(),
      mascotLine: z.string(),
      checklistItems: z.array(
        z.object({
          id: z.string(),
          text: z.string(),
          xpEligible: z.boolean(),
        })
      ),
      skillTip: z.string().nullable(),
    })
  ),
});

export type OpenAiPassOneOutput = z.infer<typeof openAiPassOneSchema>;

export const openAiPassTwoSchema = z.object({
  title: z.string().nullable(),
  description: z.string().nullable(),
  nutritionNotes: z.array(z.string()),
  nutritionTotals: z.object({
    caloriesKcal: z.number().nullable(),
    proteinG: z.number().nullable(),
    carbsG: z.number().nullable(),
    fatG: z.number().nullable(),
    fiberG: z.number().nullable(),
    sugarG: z.number().nullable(),
    sodiumMg: z.number().nullable(),
  }),
});

export type OpenAiPassTwoOutput = z.infer<typeof openAiPassTwoSchema>;
