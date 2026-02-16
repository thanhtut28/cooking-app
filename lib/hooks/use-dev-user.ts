import { useMutation } from "convex/react";
import { useCallback, useEffect, useState } from "react";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { authClient } from "@/lib/auth-client";

export type DevUserStatus = "loading" | "ready" | "error";

export interface DevUserState {
  status: DevUserStatus;
  userId: Id<"users"> | null;
  errorMessage: string | null;
  retry: () => void;
}

let cachedUserIdBySession = new Map<string, Id<"users">>();
let ensureUserInFlightBySession = new Map<string, Promise<Id<"users">>>();

function clearSessionCache(sessionId?: string | null) {
  if (!sessionId) {
    cachedUserIdBySession = new Map();
    ensureUserInFlightBySession = new Map();
    return;
  }

  cachedUserIdBySession.delete(sessionId);
  ensureUserInFlightBySession.delete(sessionId);
}

function getUserIdForSession(
  sessionId: string,
  ensureCurrentUser: () => Promise<Id<"users">>
): Promise<Id<"users">> {
  const cached = cachedUserIdBySession.get(sessionId);
  if (cached) {
    return Promise.resolve(cached);
  }

  const inFlight = ensureUserInFlightBySession.get(sessionId);
  if (inFlight) {
    return inFlight;
  }

  const request = ensureCurrentUser()
    .then((id) => {
      cachedUserIdBySession.set(sessionId, id);
      return id;
    })
    .finally(() => {
      ensureUserInFlightBySession.delete(sessionId);
    });

  ensureUserInFlightBySession.set(sessionId, request);
  return request;
}

export function useDevUser(): DevUserState {
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const ensureCurrentUser = useMutation(api.users.ensureUser.ensureCurrentUser);
  const sessionId = session?.session.id ?? null;

  const [status, setStatus] = useState<DevUserStatus>("loading");
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    clearSessionCache(sessionId);
    setUserId(null);
    setAttempt((current) => current + 1);
  }, [sessionId]);

  useEffect(() => {
    if (isSessionPending) {
      setStatus("loading");
      setErrorMessage(null);
      return;
    }

    if (!sessionId) {
      setStatus("error");
      setUserId(null);
      setErrorMessage("You are not signed in.");
      return;
    }

    const cached = cachedUserIdBySession.get(sessionId);
    if (cached) {
      setStatus("ready");
      setUserId(cached);
      setErrorMessage(null);
      return;
    }

    let cancelled = false;

    setStatus("loading");
    setErrorMessage(null);

    getUserIdForSession(sessionId, () => ensureCurrentUser({}))
      .then((resolvedUserId) => {
        if (!cancelled) {
          setUserId(resolvedUserId);
          setStatus("ready");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          clearSessionCache(sessionId);
          setUserId(null);
          setStatus("error");
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to set up your user profile."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, ensureCurrentUser, isSessionPending, sessionId]);

  return { status, userId, errorMessage, retry };
}
