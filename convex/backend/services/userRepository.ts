import { Context, Effect, Layer } from "effect";

import type { Doc, Id } from "../../_generated/dataModel";
import type { DatabaseWriter } from "../../_generated/server";
import { RepositoryError, formatUnknownCause } from "../errors";

export interface EnsureUserInput {
  readonly authSubject: string;
  readonly name: string;
  readonly email?: string;
  readonly avatarUrl?: string;
}

export interface UserRepository {
  readonly ensureForAuthSubject: (
    input: EnsureUserInput
  ) => Effect.Effect<Id<"users">, RepositoryError, never>;
  readonly getByAuthSubject: (
    authSubject: string
  ) => Effect.Effect<Doc<"users"> | null, RepositoryError, never>;
}

export const UserRepository = Context.GenericTag<UserRepository>(
  "backend/UserRepository"
);

export function makeUserRepositoryLayer(
  db: DatabaseWriter
): Layer.Layer<UserRepository> {
  return Layer.succeed(UserRepository, {
    ensureForAuthSubject: (input) =>
      Effect.tryPromise({
        try: async () => {
          const existing = await db
            .query("users")
            .withIndex("by_auth_subject", (q) =>
              q.eq("authSubject", input.authSubject)
            )
            .first();

          if (existing) {
            const updates: Partial<Doc<"users">> = {};

            if (input.name !== existing.name) {
              updates.name = input.name;
            }
            if (input.email !== undefined && input.email !== existing.email) {
              updates.email = input.email;
            }
            if (
              input.avatarUrl !== undefined &&
              input.avatarUrl !== existing.avatarUrl
            ) {
              updates.avatarUrl = input.avatarUrl;
            }
            if (existing.totalRecipesSaved === undefined) {
              updates.totalRecipesSaved = 0;
            }
            if (existing.totalRecipesCompleted === undefined) {
              updates.totalRecipesCompleted = 0;
            }

            if (Object.keys(updates).length > 0) {
              await db.patch(existing._id, updates);
            }

            return existing._id;
          }

          return db.insert("users", {
            authSubject: input.authSubject,
            name: input.name,
            email: input.email,
            avatarUrl: input.avatarUrl,
            skillLevel: "intermediate",
            dietaryRestrictions: [],
            cuisinePreferences: [],
            xp: 0,
            level: 1,
            totalRecipesSaved: 0,
            totalRecipesCompleted: 0,
            onboardingCompleted: false,
          });
        },
        catch: (cause) =>
          new RepositoryError({
            operation: "users.ensureForAuthSubject",
            reason: formatUnknownCause(cause),
          }),
      }),
    getByAuthSubject: (authSubject) =>
      Effect.tryPromise({
        try: () =>
          db
            .query("users")
            .withIndex("by_auth_subject", (q) => q.eq("authSubject", authSubject))
            .first(),
        catch: (cause) =>
          new RepositoryError({
            operation: "users.getByAuthSubject",
            reason: formatUnknownCause(cause),
          }),
      }),
  });
}
