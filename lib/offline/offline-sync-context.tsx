import { useMutation, useQuery } from "convex/react";
import { useNetworkState } from "expo-network";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import {
  loadOfflineOutbox,
  loadOfflineSnapshot,
  saveOfflineOutbox,
  saveOfflineSnapshot,
} from "@/lib/offline/storage";
import type { OfflineOutboxOperation, OfflineSnapshot } from "@/lib/offline/types";

type EnqueueOfflineOperationInput = Omit<
  OfflineOutboxOperation,
  "id" | "createdAt" | "retryCount"
>;

interface OfflineSyncContextValue {
  isOnline: boolean;
  isSnapshotHydrated: boolean;
  isSyncingOutbox: boolean;
  pendingOperationCount: number;
  snapshot: OfflineSnapshot | null;
  enqueueOperation: (operation: EnqueueOfflineOperationInput) => Promise<string | null>;
  applySnapshotUpdate: (updater: (snapshot: OfflineSnapshot) => OfflineSnapshot) => Promise<void>;
  flushOutbox: () => Promise<void>;
}

const OfflineSyncContext = createContext<OfflineSyncContextValue | null>(null);

function createEmptyOfflineSnapshot(): OfflineSnapshot {
  return {
    pulledAt: Date.now(),
    recipes: [],
    cookbooks: [],
    cookbookRecipeLinks: [],
    groceryLists: [],
    groceryItems: [],
    ingredientCatalog: [],
    activeCookingTimers: [],
  };
}

function toOperationId(): string {
  return `op-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function OfflineSyncProvider({ children }: { children: ReactNode }) {
  const { status: userStatus, userId } = useDevUser();
  const networkState = useNetworkState();
  const isOnline = useMemo(() => {
    if (networkState.isInternetReachable !== undefined) {
      return Boolean(networkState.isInternetReachable);
    }
    if (networkState.isConnected !== undefined) {
      return Boolean(networkState.isConnected);
    }
    return true;
  }, [networkState.isConnected, networkState.isInternetReachable]);

  const createCookbook = useMutation(api.cookbooks.createCookbook.createCookbook);
  const setRecipeCookbooks = useMutation(api.cookbooks.setRecipeCookbooks.setRecipeCookbooks);
  const updateRecipePreferredServings = useMutation(
    api.recipes.updateRecipePreferredServings.updateRecipePreferredServings,
  );
  const ensureActiveGroceryList = useMutation(
    api.groceries.ensureActiveGroceryList.ensureActiveGroceryList,
  );
  const createGroceryList = useMutation(api.groceries.createGroceryList.createGroceryList);
  const setActiveGroceryList = useMutation(
    api.groceries.setActiveGroceryList.setActiveGroceryList,
  );
  const renameGroceryList = useMutation(api.groceries.renameGroceryList.renameGroceryList);
  const deleteGroceryList = useMutation(api.groceries.deleteGroceryList.deleteGroceryList);
  const upsertGroceryItemFromCatalog = useMutation(
    api.groceries.upsertGroceryItemFromCatalog.upsertGroceryItemFromCatalog,
  );
  const createManualGroceryItem = useMutation(
    api.groceries.createManualGroceryItem.createManualGroceryItem,
  );
  const toggleGroceryItemChecked = useMutation(
    api.groceries.toggleGroceryItemChecked.toggleGroceryItemChecked,
  );
  const updateGroceryItem = useMutation(api.groceries.updateGroceryItem.updateGroceryItem);
  const removeGroceryItem = useMutation(api.groceries.removeGroceryItem.removeGroceryItem);
  const addRecipeIngredientsToActiveList = useMutation(
    api.groceries.addRecipeIngredientsToActiveList.addRecipeIngredientsToActiveList,
  );
  const upsertActiveCookingTimer = useMutation(
    api.cookingTimers.upsertActiveCookingTimer.upsertActiveCookingTimer,
  );
  const clearActiveCookingTimer = useMutation(
    api.cookingTimers.clearActiveCookingTimer.clearActiveCookingTimer,
  );
  const recordRecipeCompleted = useMutation(
    api.gamification.recordRecipeCompleted.recordRecipeCompleted,
  );
  const recordStepInteraction = useMutation(
    api.gamification.recordStepInteraction.recordStepInteraction,
  );

  const pulledSnapshot = useQuery(
    api.sync.getOfflineSnapshot.getOfflineSnapshot,
    userStatus === "ready" && userId && isOnline ? {} : "skip",
  );

  const [snapshot, setSnapshot] = useState<OfflineSnapshot | null>(null);
  const [isSnapshotHydrated, setIsSnapshotHydrated] = useState(false);
  const [outbox, setOutbox] = useState<OfflineOutboxOperation[]>([]);
  const [isSyncingOutbox, setIsSyncingOutbox] = useState(false);

  const snapshotRef = useRef<OfflineSnapshot | null>(null);
  const outboxRef = useRef<OfflineOutboxOperation[]>([]);
  const isFlushingRef = useRef(false);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  useEffect(() => {
    outboxRef.current = outbox;
  }, [outbox]);

  useEffect(() => {
    if (userStatus !== "ready" || !userId) {
      setSnapshot(null);
      setOutbox([]);
      setIsSnapshotHydrated(userStatus !== "loading");
      return;
    }

    let cancelled = false;
    setIsSnapshotHydrated(false);

    void Promise.all([loadOfflineSnapshot(String(userId)), loadOfflineOutbox(String(userId))])
      .then(([cachedSnapshot, cachedOutbox]) => {
        if (cancelled) {
          return;
        }

        setSnapshot(cachedSnapshot);
        setOutbox(cachedOutbox);
        setIsSnapshotHydrated(true);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        setSnapshot(null);
        setOutbox([]);
        setIsSnapshotHydrated(true);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, userStatus]);

  useEffect(() => {
    if (userStatus !== "ready" || !userId || !pulledSnapshot) {
      return;
    }

    const nextSnapshot: OfflineSnapshot = {
      pulledAt: pulledSnapshot.pulledAt,
      recipes: pulledSnapshot.recipes,
      cookbooks: pulledSnapshot.cookbooks,
      cookbookRecipeLinks: pulledSnapshot.cookbookRecipeLinks,
      groceryLists: pulledSnapshot.groceryLists,
      groceryItems: pulledSnapshot.groceryItems,
      ingredientCatalog: pulledSnapshot.ingredientCatalog,
      activeCookingTimers: pulledSnapshot.activeCookingTimers,
    };

    setSnapshot(nextSnapshot);
    void saveOfflineSnapshot(String(userId), nextSnapshot);
  }, [pulledSnapshot, userId, userStatus]);

  const applySnapshotUpdate = useCallback(
    async (updater: (current: OfflineSnapshot) => OfflineSnapshot) => {
      if (userStatus !== "ready" || !userId) {
        return;
      }

      setSnapshot((current) => {
        const base = current ?? createEmptyOfflineSnapshot();
        const next = updater(base);
        snapshotRef.current = next;
        void saveOfflineSnapshot(String(userId), next);
        return next;
      });
    },
    [userId, userStatus],
  );

  const executeOperation = useCallback(
    async (operation: OfflineOutboxOperation) => {
      switch (operation.type) {
        case "createCookbook": {
          await createCookbook({
            name: operation.payload.name,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "setRecipeCookbooks": {
          await setRecipeCookbooks({
            recipeId: operation.payload.recipeId as Id<"recipes">,
            cookbookIds: operation.payload.cookbookIds.map((id) => id as Id<"cookbooks">),
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "updateRecipePreferredServings": {
          await updateRecipePreferredServings({
            recipeId: operation.payload.recipeId as Id<"recipes">,
            preferredServings: operation.payload.preferredServings,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "ensureActiveGroceryList": {
          await ensureActiveGroceryList({});
          return;
        }
        case "createGroceryList": {
          await createGroceryList({
            name: operation.payload.name,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "setActiveGroceryList": {
          await setActiveGroceryList({
            listId: operation.payload.listId as Id<"grocery_lists">,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "renameGroceryList": {
          await renameGroceryList({
            listId: operation.payload.listId as Id<"grocery_lists">,
            name: operation.payload.name,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "deleteGroceryList": {
          await deleteGroceryList({
            listId: operation.payload.listId as Id<"grocery_lists">,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "upsertGroceryItemFromCatalog": {
          await upsertGroceryItemFromCatalog({
            listId: operation.payload.listId as Id<"grocery_lists">,
            ingredientName: operation.payload.ingredientName,
            quantity: operation.payload.quantity,
            unit: operation.payload.unit,
            sourceRecipeId: operation.payload.sourceRecipeId as Id<"recipes"> | undefined,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "createManualGroceryItem": {
          await createManualGroceryItem({
            listId: operation.payload.listId as Id<"grocery_lists">,
            name: operation.payload.name,
            quantity: operation.payload.quantity,
            unit: operation.payload.unit,
            section: operation.payload.section,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "toggleGroceryItemChecked": {
          await toggleGroceryItemChecked({
            itemId: operation.payload.itemId as Id<"grocery_items">,
            isChecked: operation.payload.isChecked,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "updateGroceryItem": {
          await updateGroceryItem({
            itemId: operation.payload.itemId as Id<"grocery_items">,
            name: operation.payload.name,
            quantity: operation.payload.quantity,
            unit: operation.payload.unit,
            section: operation.payload.section,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "removeGroceryItem": {
          await removeGroceryItem({
            itemId: operation.payload.itemId as Id<"grocery_items">,
          });
          return;
        }
        case "addRecipeIngredientsToActiveList": {
          await addRecipeIngredientsToActiveList({
            recipeId: operation.payload.recipeId as Id<"recipes">,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "upsertActiveCookingTimer": {
          await upsertActiveCookingTimer({
            recipeId: operation.payload.recipeId as Id<"recipes">,
            stepIndex: operation.payload.stepIndex,
            timerStatus: operation.payload.timerStatus,
            stepDurationSeconds: operation.payload.stepDurationSeconds,
            pausedRemainingSeconds: operation.payload.pausedRemainingSeconds,
            timerEndAtMs: operation.payload.timerEndAtMs,
            clientUpdatedAt: operation.payload.clientUpdatedAt,
          });
          return;
        }
        case "clearActiveCookingTimer": {
          await clearActiveCookingTimer({
            recipeId: operation.payload.recipeId as Id<"recipes">,
          });
          return;
        }
        case "recordRecipeCompleted": {
          await recordRecipeCompleted({
            recipeId: operation.payload.recipeId as Id<"recipes">,
            clientEventId: operation.payload.clientEventId,
            timezone: operation.payload.timezone,
            cookSessionStartedAt: operation.payload.cookSessionStartedAt,
            occurredAt: operation.payload.occurredAt,
            source: "offline_outbox",
          });
          return;
        }
        case "recordStepInteraction": {
          await recordStepInteraction({
            recipeId: operation.payload.recipeId as Id<"recipes">,
            clientSessionId: operation.payload.clientSessionId,
            stepIndex: operation.payload.stepIndex,
            interactionType: operation.payload.interactionType,
            checklistItemId: operation.payload.checklistItemId,
            clientEventId: operation.payload.clientEventId,
            timezone: operation.payload.timezone,
            occurredAt: operation.payload.occurredAt,
          });
          return;
        }
      }
    },
    [
      addRecipeIngredientsToActiveList,
      clearActiveCookingTimer,
      createGroceryList,
      createCookbook,
      createManualGroceryItem,
      deleteGroceryList,
      ensureActiveGroceryList,
      recordRecipeCompleted,
      recordStepInteraction,
      removeGroceryItem,
      renameGroceryList,
      setActiveGroceryList,
      setRecipeCookbooks,
      toggleGroceryItemChecked,
      updateGroceryItem,
      updateRecipePreferredServings,
      upsertGroceryItemFromCatalog,
      upsertActiveCookingTimer,
    ],
  );

  const flushOutbox = useCallback(async () => {
    if (!isOnline || userStatus !== "ready" || !userId || isFlushingRef.current) {
      return;
    }

    const pending = outboxRef.current;
    if (pending.length === 0) {
      return;
    }

    isFlushingRef.current = true;
    setIsSyncingOutbox(true);

    try {
      let nextOutbox = [...pending];

      while (nextOutbox.length > 0) {
        const currentOperation = nextOutbox[0];
        try {
          await executeOperation(currentOperation);
          nextOutbox = nextOutbox.slice(1);
        } catch {
          const failedOperation: OfflineOutboxOperation = {
            ...currentOperation,
            retryCount: currentOperation.retryCount + 1,
          };
          nextOutbox = [failedOperation, ...nextOutbox.slice(1)];
          break;
        }
      }

      outboxRef.current = nextOutbox;
      setOutbox(nextOutbox);
      await saveOfflineOutbox(String(userId), nextOutbox);
    } finally {
      isFlushingRef.current = false;
      setIsSyncingOutbox(false);
    }
  }, [executeOperation, isOnline, userId, userStatus]);

  useEffect(() => {
    if (!isOnline || userStatus !== "ready" || !userId) {
      return;
    }

    if (outbox.length === 0) {
      return;
    }

    void flushOutbox();
  }, [flushOutbox, isOnline, outbox.length, userId, userStatus]);

  const enqueueOperation = useCallback(
    async (operationInput: EnqueueOfflineOperationInput) => {
      if (userStatus !== "ready" || !userId) {
        return null;
      }

      const nextOperation = {
        ...operationInput,
        id: toOperationId(),
        createdAt: Date.now(),
        retryCount: 0,
      } as OfflineOutboxOperation;

      const nextOutbox = [
        ...outboxRef.current.filter((operation) => operation.dedupeKey !== nextOperation.dedupeKey),
        nextOperation,
      ];

      outboxRef.current = nextOutbox;
      setOutbox(nextOutbox);
      await saveOfflineOutbox(String(userId), nextOutbox);

      if (isOnline) {
        void flushOutbox();
      }

      return nextOperation.id;
    },
    [flushOutbox, isOnline, userId, userStatus],
  );

  const value = useMemo<OfflineSyncContextValue>(
    () => ({
      isOnline,
      isSnapshotHydrated,
      isSyncingOutbox,
      pendingOperationCount: outbox.length,
      snapshot,
      enqueueOperation,
      applySnapshotUpdate,
      flushOutbox,
    }),
    [
      applySnapshotUpdate,
      enqueueOperation,
      flushOutbox,
      isOnline,
      isSnapshotHydrated,
      isSyncingOutbox,
      outbox.length,
      snapshot,
    ],
  );

  return <OfflineSyncContext.Provider value={value}>{children}</OfflineSyncContext.Provider>;
}

export function useOfflineSync(): OfflineSyncContextValue {
  const context = useContext(OfflineSyncContext);
  if (!context) {
    throw new Error("useOfflineSync must be used within OfflineSyncProvider");
  }
  return context;
}
