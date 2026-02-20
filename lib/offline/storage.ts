import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Id } from "@/convex/_generated/dataModel";
import type { OfflineOutboxOperation, OfflineSnapshot } from "@/lib/offline/types";

const OFFLINE_STORAGE_PREFIX = "souschef-offline-v2";

function getSnapshotStorageKey(userId: string): string {
  return `${OFFLINE_STORAGE_PREFIX}:snapshot:${userId}`;
}

function getOutboxStorageKey(userId: string): string {
  return `${OFFLINE_STORAGE_PREFIX}:outbox:${userId}`;
}

function getSessionUserIdStorageKey(sessionId: string): string {
  return `${OFFLINE_STORAGE_PREFIX}:session-user:${sessionId}`;
}

function parseJson<T>(rawValue: string | null): T | null {
  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    return null;
  }
}

export async function loadOfflineSnapshot(userId: string): Promise<OfflineSnapshot | null> {
  const rawValue = await AsyncStorage.getItem(getSnapshotStorageKey(userId));
  return parseJson<OfflineSnapshot>(rawValue);
}

export async function saveOfflineSnapshot(userId: string, snapshot: OfflineSnapshot): Promise<void> {
  await AsyncStorage.setItem(getSnapshotStorageKey(userId), JSON.stringify(snapshot));
}

export async function clearOfflineSnapshot(userId: string): Promise<void> {
  await AsyncStorage.removeItem(getSnapshotStorageKey(userId));
}

export async function loadOfflineOutbox(userId: string): Promise<OfflineOutboxOperation[]> {
  const rawValue = await AsyncStorage.getItem(getOutboxStorageKey(userId));
  return parseJson<OfflineOutboxOperation[]>(rawValue) ?? [];
}

export async function saveOfflineOutbox(
  userId: string,
  operations: OfflineOutboxOperation[],
): Promise<void> {
  await AsyncStorage.setItem(getOutboxStorageKey(userId), JSON.stringify(operations));
}

export async function clearOfflineOutbox(userId: string): Promise<void> {
  await AsyncStorage.removeItem(getOutboxStorageKey(userId));
}

export async function loadCachedUserIdForSession(
  sessionId: string,
): Promise<Id<"users"> | null> {
  const rawValue = await AsyncStorage.getItem(getSessionUserIdStorageKey(sessionId));
  if (!rawValue) {
    return null;
  }

  return rawValue as Id<"users">;
}

export async function saveCachedUserIdForSession(
  sessionId: string,
  userId: Id<"users">,
): Promise<void> {
  await AsyncStorage.setItem(getSessionUserIdStorageKey(sessionId), String(userId));
}

export async function clearCachedUserIdForSession(sessionId: string): Promise<void> {
  await AsyncStorage.removeItem(getSessionUserIdStorageKey(sessionId));
}
