import { useMutation } from "convex/react";
import { useCallback, useEffect, useState } from "react";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { authClient } from "@/lib/auth-client";
import {
  clearCachedUserIdForSession,
  loadCachedUserIdForSession,
  saveCachedUserIdForSession,
} from "@/lib/offline/storage";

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
  void clearCachedUserIdForSession(sessionId);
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

    let cancelled = false;

    const hydrateUser = async () => {
      const memoryCachedUserId = cachedUserIdBySession.get(sessionId);
      const persistedCachedUserId =
        memoryCachedUserId ?? (await loadCachedUserIdForSession(sessionId));

      if (persistedCachedUserId) {
        cachedUserIdBySession.set(sessionId, persistedCachedUserId);
        if (!cancelled) {
          setStatus("ready");
          setUserId(persistedCachedUserId);
          setErrorMessage(null);
        }
        return;
      }

      setStatus("loading");
      setErrorMessage(null);

      try {
        const resolvedUserId = await getUserIdForSession(sessionId, () => ensureCurrentUser({}));
        if (cancelled) {
          return;
        }

        setUserId(resolvedUserId);
        setStatus("ready");
        setErrorMessage(null);
        void saveCachedUserIdForSession(sessionId, resolvedUserId);
      } catch (error) {
        if (cancelled) {
          return;
        }

        const fallbackCachedUserId = await loadCachedUserIdForSession(sessionId);
        if (fallbackCachedUserId) {
          cachedUserIdBySession.set(sessionId, fallbackCachedUserId);
          setUserId(fallbackCachedUserId);
          setStatus("ready");
          setErrorMessage(null);
          return;
        }

        clearSessionCache(sessionId);
        setUserId(null);
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to set up your user profile."
        );
      }
    };

    void hydrateUser();

    return () => {
      cancelled = true;
    };
  }, [attempt, ensureCurrentUser, isSessionPending, sessionId]);

  return { status, userId, errorMessage, retry };
}
