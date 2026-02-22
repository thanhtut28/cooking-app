"use node";

import { internal } from "../_generated/api";
import { api } from "../_generated/api";
import { action } from "../_generated/server";
import { v } from "convex/values";

import { backendErrorToMessage } from "../backend/errors";
import { recipeImportLayer } from "../backend/layers";
import { importRecipeFromUrlProgram } from "../backend/programs/recipes";
import { runBackendEffect } from "../backend/runtime";
import { parsedRecipeValidator } from "../backend/validators";
import type {
  RecipeImportSessionProgress,
  RecipeImportStageKey,
  RecipeImportStageUpdate,
} from "../backend/types";

const IMPORT_STAGE_ORDER: RecipeImportStageKey[] = [
  "validate_url",
  "fetch_html",
  "parse_recipe",
  "classify_ingredients",
  "enrich_narrative",
  "finalize",
];

function normalizeRequestId(rawRequestId: string | undefined): string {
  const normalized = rawRequestId?.trim();
  if (normalized && normalized.length <= 80) {
    return normalized;
  }

  return `import-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

type MutableImportStage = {
  key: RecipeImportStageKey;
  status: "pending" | "running" | "completed" | "degraded" | "failed";
  startedAt?: number;
  endedAt?: number;
  message?: string;
};

function createInitialStages(): MutableImportStage[] {
  return IMPORT_STAGE_ORDER.map((key) => ({
    key,
    status: "pending",
  }));
}

type MutableImportSession = {
  userId: RecipeImportSessionProgress["userId"];
  requestId: string;
  url: string;
  overallStatus: RecipeImportSessionProgress["overallStatus"];
  currentStage?: RecipeImportStageKey;
  stages: MutableImportStage[];
  degradedWarnings: string[];
  failureMessage?: string;
  startedAt: number;
  updatedAt: number;
  completedAt?: number;
};

export const importFromUrl = action({
  args: {
    url: v.string(),
    requestId: v.optional(v.string()),
  },
  returns: parsedRecipeValidator,
  handler: async (ctx, args) => {
    const user = await ctx.runQuery(api.users.getCurrentUser.getCurrentUser, {});
    if (!user) {
      throw new Error("Complete user setup before importing recipes.");
    }

    const userId = user._id;
    const requestId = normalizeRequestId(args.requestId);
    const normalizedUrl = args.url.trim();
    const now = Date.now();

    const session: MutableImportSession = {
      userId,
      requestId,
      url: normalizedUrl,
      overallStatus: "running",
      currentStage: "validate_url",
      stages: createInitialStages(),
      degradedWarnings: [],
      startedAt: now,
      updatedAt: now,
    };

    const persistSession = async () => {
      try {
        await ctx.runMutation(
          internal.internal.recipeImportSessions.upsertRecipeImportSession,
          {
            session,
          }
        );
      } catch (error) {
        console.warn("Failed to update recipe import progress", error);
      }
    };

    const applyStageUpdate = async (update: RecipeImportStageUpdate) => {
      const timestamp = Date.now();
      session.updatedAt = timestamp;
      session.currentStage = update.stage;

      const stage = session.stages.find((entry) => entry.key === update.stage);
      if (stage) {
        stage.status = update.status;
        if (update.status === "running") {
          stage.startedAt ??= timestamp;
          delete stage.endedAt;
        }
        if (
          update.status === "completed" ||
          update.status === "degraded" ||
          update.status === "failed"
        ) {
          stage.startedAt ??= timestamp;
          stage.endedAt = timestamp;
        }
        if (update.message) {
          stage.message = update.message;
        }
      }

      if (update.status === "degraded" && update.message) {
        const warning = update.message.trim();
        if (warning && !session.degradedWarnings.includes(warning)) {
          session.degradedWarnings.push(warning);
        }
      }

      if (update.status === "failed") {
        session.overallStatus = "failed";
        session.failureMessage = update.message ?? "Recipe import failed.";
        session.completedAt = timestamp;
      }

      if (update.stage === "finalize" && update.status === "completed") {
        session.overallStatus = "completed";
        delete session.failureMessage;
        session.completedAt = timestamp;
      }

      await persistSession();
    };

    await persistSession();
    await applyStageUpdate({
      stage: "validate_url",
      status: "running",
      message: "Validating URL...",
    });

    try {
      // Quick upfront validation so users see immediate feedback before network work starts.
      new URL(normalizedUrl);
      await applyStageUpdate({
        stage: "validate_url",
        status: "completed",
        message: "URL validated.",
      });
    } catch {
      await applyStageUpdate({
        stage: "validate_url",
        status: "failed",
        message: "Please provide a valid URL.",
      });
      throw new Error("Please provide a valid URL");
    }

    try {
      return await runBackendEffect(
        importRecipeFromUrlProgram(normalizedUrl, {
          onStageUpdate: applyStageUpdate,
        }),
        recipeImportLayer,
        backendErrorToMessage
      );
    } catch (error) {
      if (session.overallStatus !== "failed") {
        await applyStageUpdate({
          stage: session.currentStage ?? "finalize",
          status: "failed",
          message:
            error instanceof Error
              ? error.message
              : "Recipe import failed. Please try again.",
        });
      }

      throw error;
    }
  },
});
