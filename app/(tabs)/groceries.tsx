import { useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TextInput } from "@/components/ui/text-input";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import {
  listGroceryItemsFromSnapshot,
  listGroceryListsFromSnapshot,
  searchIngredientCatalogFromSnapshot,
} from "@/lib/offline/snapshot-selectors";
import {
  GROCERY_SECTION_LABELS,
  GROCERY_SECTION_ORDER,
  normalizeGrocerySection,
} from "@/lib/utils/grocery-sections";

type GroceryListSummary = Doc<"grocery_lists"> & { itemCount: number };

type SearchSuggestion = {
  canonicalName: string;
  section: Doc<"grocery_items">["section"];
  iconKey: string;
  aliases: string[];
  matchText: string;
};

const DISPLAY_SECTION_ORDER = GROCERY_SECTION_ORDER.filter(
  (section) => section !== "other",
);
const SECTION_ORDER_LOOKUP = new Map(
  DISPLAY_SECTION_ORDER.map((section, index) => [section, index] as const),
);

function parseQuantityValue(quantity: string): number | null {
  const value = quantity.trim();
  if (!value) {
    return null;
  }

  if (/^\d+(?:\.\d+)?$/.test(value)) {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  const fraction = value.match(/^(\d+)\/(\d+)$/);
  if (!fraction) {
    return null;
  }
  const numerator = Number.parseInt(fraction[1], 10);
  const denominator = Number.parseInt(fraction[2], 10);
  if (!denominator) {
    return null;
  }
  return numerator / denominator;
}

function formatQuantityValue(quantity: number): string {
  if (Number.isInteger(quantity)) {
    return String(quantity);
  }
  return String(Math.round(quantity * 100) / 100).replace(/\.?0+$/, "");
}

function mergeQuantity(
  existingQuantity: string,
  incomingQuantity: string,
): string {
  const left = parseQuantityValue(existingQuantity);
  const right = parseQuantityValue(incomingQuantity);
  if (left !== null && right !== null) {
    return formatQuantityValue(left + right);
  }
  if (existingQuantity.trim() === incomingQuantity.trim()) {
    return existingQuantity.trim() || "1";
  }
  return `${existingQuantity.trim() || "1"} + ${incomingQuantity.trim() || "1"}`;
}

function normalizedMergeKey(name: string, unit: string | undefined): string {
  return `${name.trim().toLowerCase()}::${unit?.trim().toLowerCase() ?? ""}`;
}

function compareItems(left: Doc<"grocery_items">, right: Doc<"grocery_items">): number {
  if (left.isChecked !== right.isChecked) {
    return left.isChecked ? 1 : -1;
  }

  const leftSection = normalizeGrocerySection(left.section);
  const rightSection = normalizeGrocerySection(right.section);
  const leftOrder = SECTION_ORDER_LOOKUP.get(leftSection) ?? Number.MAX_SAFE_INTEGER;
  const rightOrder = SECTION_ORDER_LOOKUP.get(rightSection) ?? Number.MAX_SAFE_INTEGER;
  if (leftOrder !== rightOrder) {
    return leftOrder - rightOrder;
  }

  return left.name.localeCompare(right.name);
}

export default function GroceriesScreen() {
  const insets = useSafeAreaInsets();
  const { status: userStatus, userId, errorMessage, retry } = useDevUser();
  const { applySnapshotUpdate, enqueueOperation, isOnline, snapshot } = useOfflineSync();

  const ensureActiveGroceryList = useMutation(
    api.groceries.ensureActiveGroceryList.ensureActiveGroceryList,
  );
  const createGroceryList = useMutation(api.groceries.createGroceryList.createGroceryList);
  const setActiveGroceryList = useMutation(
    api.groceries.setActiveGroceryList.setActiveGroceryList,
  );
  const renameGroceryList = useMutation(api.groceries.renameGroceryList.renameGroceryList);
  const deleteGroceryList = useMutation(api.groceries.deleteGroceryList.deleteGroceryList);
  const toggleGroceryItemChecked = useMutation(
    api.groceries.toggleGroceryItemChecked.toggleGroceryItemChecked,
  );
  const updateGroceryItem = useMutation(api.groceries.updateGroceryItem.updateGroceryItem);
  const removeGroceryItem = useMutation(api.groceries.removeGroceryItem.removeGroceryItem);
  const upsertGroceryItemFromCatalog = useMutation(
    api.groceries.upsertGroceryItemFromCatalog.upsertGroceryItemFromCatalog,
  );
  const createManualGroceryItem = useMutation(
    api.groceries.createManualGroceryItem.createManualGroceryItem,
  );

  const [selectedListId, setSelectedListId] = useState<Id<"grocery_lists"> | null>(null);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearchText, setDebouncedSearchText] = useState("");
  const [newListName, setNewListName] = useState("");
  const [renameListName, setRenameListName] = useState("");

  const shouldQueryRemote = userStatus === "ready" && Boolean(userId) && isOnline;

  const remoteListSummaries = useQuery(
    api.groceries.listUserGroceryLists.listUserGroceryLists,
    shouldQueryRemote ? {} : "skip",
  );

  const snapshotListSummaries = useMemo<GroceryListSummary[]>(() => {
    if (!snapshot) {
      return [];
    }
    const itemCountByListId = new Map<string, number>();
    for (const item of snapshot.groceryItems) {
      const key = String(item.listId);
      itemCountByListId.set(key, (itemCountByListId.get(key) ?? 0) + 1);
    }

    return listGroceryListsFromSnapshot(snapshot).map((list) => ({
      ...list,
      itemCount: itemCountByListId.get(String(list._id)) ?? 0,
    }));
  }, [snapshot]);

  const listSummaries = useMemo(
    () => remoteListSummaries ?? snapshotListSummaries,
    [remoteListSummaries, snapshotListSummaries],
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchText(searchText.trim());
    }, 180);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [searchText]);

  useEffect(() => {
    if (!shouldQueryRemote || remoteListSummaries === undefined) {
      return;
    }

    if (remoteListSummaries.length > 0) {
      return;
    }

    void ensureActiveGroceryList({});
  }, [ensureActiveGroceryList, remoteListSummaries, shouldQueryRemote]);

  useEffect(() => {
    if (listSummaries.length === 0) {
      setSelectedListId(null);
      setRenameListName("");
      return;
    }

    const currentExists =
      selectedListId &&
      listSummaries.some((list) => String(list._id) === String(selectedListId));

    if (!currentExists) {
      const defaultId = listSummaries.find((list) => list.isActive)?._id ?? listSummaries[0]._id;
      setSelectedListId(defaultId);
    }
  }, [listSummaries, selectedListId]);

  const activeList = useMemo(
    () =>
      (selectedListId
        ? listSummaries.find((list) => String(list._id) === String(selectedListId))
        : undefined) ??
      listSummaries.find((list) => list.isActive) ??
      listSummaries[0] ??
      null,
    [listSummaries, selectedListId],
  );

  useEffect(() => {
    setRenameListName(activeList?.name ?? "");
  }, [activeList?._id, activeList?.name]);

  const remoteItemsResult = useQuery(
    api.groceries.listGroceryItems.listGroceryItems,
    shouldQueryRemote && activeList ? { listId: activeList._id } : "skip",
  );

  const baseItems = useMemo(() => {
    if (remoteItemsResult?.items !== undefined) {
      return remoteItemsResult.items;
    }
    if (!snapshot || !activeList) {
      return [];
    }
    return listGroceryItemsFromSnapshot(snapshot, activeList._id);
  }, [activeList, remoteItemsResult?.items, snapshot]);

  const filteredItems = useMemo(() => {
    const needle = searchText.trim().toLowerCase();
    if (!needle) {
      return [...baseItems].sort(compareItems);
    }
    return baseItems
      .filter((item) => {
        const normalizedName = item.normalizedName ?? item.name.toLowerCase();
        return (
          item.name.toLowerCase().includes(needle) ||
          normalizedName.includes(needle)
        );
      })
      .sort(compareItems);
  }, [baseItems, searchText]);

  const groupedSections = useMemo(() => {
    const itemsBySection = new Map<string, Doc<"grocery_items">[]>();
    for (const item of filteredItems) {
      const section = normalizeGrocerySection(item.section);
      const key = section;
      const current = itemsBySection.get(key) ?? [];
      current.push(item);
      itemsBySection.set(key, current);
    }

    return DISPLAY_SECTION_ORDER
      .map((section) => ({
        key: section,
        title: GROCERY_SECTION_LABELS[section],
        data: itemsBySection.get(section) ?? [],
      }))
      .filter((section) => section.data.length > 0);
  }, [filteredItems]);

  const remoteCatalogSuggestions = useQuery(
    api.groceries.searchIngredientCatalog.searchIngredientCatalog,
    shouldQueryRemote && debouncedSearchText
      ? {
          query: debouncedSearchText,
          limit: 12,
        }
      : "skip",
  );

  const suggestions = useMemo<SearchSuggestion[]>(() => {
    if (!debouncedSearchText) {
      return [];
    }

    if (remoteCatalogSuggestions !== undefined) {
      return remoteCatalogSuggestions.map((entry) => ({
        canonicalName: entry.canonicalName,
        section: normalizeGrocerySection(entry.section),
        iconKey: entry.iconKey,
        aliases: entry.aliases,
        matchText: entry.matchText,
      }));
    }

    return searchIngredientCatalogFromSnapshot(snapshot, debouncedSearchText, 12).map(
      (entry) => ({
        canonicalName: entry.canonicalName,
        section: normalizeGrocerySection(entry.section),
        iconKey: entry.iconKey,
        aliases: entry.aliases,
        matchText: entry.canonicalName,
      }),
    );
  }, [debouncedSearchText, remoteCatalogSuggestions, snapshot]);

  const ensureListReady = useCallback(async (): Promise<Id<"grocery_lists"> | null> => {
    if (activeList) {
      return activeList._id;
    }

    if (!isOnline) {
      Alert.alert(
        "No grocery list yet",
        "Connect once to initialize your first grocery list.",
      );
      return null;
    }

    const created = await ensureActiveGroceryList({});
    setSelectedListId(created._id);
    return created._id;
  }, [activeList, ensureActiveGroceryList, isOnline]);

  const applyOfflineUpsert = useCallback(
    async (input: {
      listId: Id<"grocery_lists">;
      name: string;
      quantity: string;
      unit?: string;
      section: Doc<"grocery_items">["section"];
      iconKey?: string;
      sourceRecipeId?: Id<"recipes">;
    }) => {
      await applySnapshotUpdate((currentSnapshot) => {
        const now = Date.now();
        const mergeKey = normalizedMergeKey(input.name, input.unit);

        const duplicateIndex = currentSnapshot.groceryItems.findIndex((item) => {
          if (String(item.listId) !== String(input.listId)) {
            return false;
          }
          const itemKey = normalizedMergeKey(item.normalizedName ?? item.name, item.unit);
          return itemKey === mergeKey;
        });

        if (duplicateIndex >= 0) {
          const target = currentSnapshot.groceryItems[duplicateIndex];
          const nextItems = [...currentSnapshot.groceryItems];
          nextItems[duplicateIndex] = {
            ...target,
            quantity: mergeQuantity(target.quantity, input.quantity),
            unit: target.unit ?? input.unit,
            updatedAt: now,
            iconKey: target.iconKey ?? input.iconKey,
            sourceRecipeId: target.sourceRecipeId ?? input.sourceRecipeId,
          };

          return {
            ...currentSnapshot,
            groceryItems: nextItems,
          };
        }

        const nextItem: Doc<"grocery_items"> = {
          _id: `offline-item-${now}-${Math.random().toString(36).slice(2, 10)}` as Id<"grocery_items">,
          _creationTime: now,
          listId: input.listId,
          name: input.name.trim(),
          normalizedName: input.name.trim().toLowerCase(),
          quantity: input.quantity,
          unit: input.unit,
          iconKey: input.iconKey,
          section: input.section,
          isChecked: false,
          sourceRecipeId: input.sourceRecipeId,
          createdAt: now,
          updatedAt: now,
        };

        return {
          ...currentSnapshot,
          groceryItems: [...currentSnapshot.groceryItems, nextItem],
        };
      });
    },
    [applySnapshotUpdate],
  );

  const onCreateList = useCallback(async () => {
    const name = newListName.trim();
    if (!name) {
      return;
    }

    const clientUpdatedAt = Date.now();
    try {
      if (!isOnline) {
        await enqueueOperation({
          type: "createGroceryList",
          dedupeKey: `createGroceryList:${name.toLowerCase()}`,
          payload: {
            name,
            clientUpdatedAt,
          },
        });
        Alert.alert("Saved offline", "List creation is queued for sync.");
      } else {
        const list = await createGroceryList({
          name,
          clientUpdatedAt,
        });
        setSelectedListId(list._id);
      }
      setNewListName("");
    } catch (error) {
      Alert.alert(
        "Unable to create list",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }, [createGroceryList, enqueueOperation, isOnline, newListName]);

  const onSelectList = useCallback(
    async (listId: Id<"grocery_lists">) => {
      setSelectedListId(listId);
      const clientUpdatedAt = Date.now();
      try {
        if (!isOnline) {
          await applySnapshotUpdate((currentSnapshot) => ({
            ...currentSnapshot,
            groceryLists: currentSnapshot.groceryLists.map((list) => ({
              ...list,
              isActive: String(list._id) === String(listId),
              updatedAt: clientUpdatedAt,
            })),
          }));
          await enqueueOperation({
            type: "setActiveGroceryList",
            dedupeKey: `setActiveGroceryList:${listId}`,
            payload: {
              listId: String(listId),
              clientUpdatedAt,
            },
          });
          return;
        }

        await setActiveGroceryList({
          listId,
          clientUpdatedAt,
        });
      } catch (error) {
        Alert.alert(
          "Unable to switch list",
          error instanceof Error ? error.message : "Please try again.",
        );
      }
    },
    [applySnapshotUpdate, enqueueOperation, isOnline, setActiveGroceryList],
  );

  const onRenameActiveList = useCallback(async () => {
    if (!activeList) {
      return;
    }

    const name = renameListName.trim();
    if (!name || name === activeList.name) {
      return;
    }

    const clientUpdatedAt = Date.now();
    try {
      if (!isOnline) {
        await applySnapshotUpdate((currentSnapshot) => ({
          ...currentSnapshot,
          groceryLists: currentSnapshot.groceryLists.map((list) =>
            String(list._id) === String(activeList._id)
              ? { ...list, name, normalizedName: name.toLowerCase(), updatedAt: clientUpdatedAt }
              : list,
          ),
        }));
        await enqueueOperation({
          type: "renameGroceryList",
          dedupeKey: `renameGroceryList:${activeList._id}`,
          payload: {
            listId: String(activeList._id),
            name,
            clientUpdatedAt,
          },
        });
        return;
      }

      await renameGroceryList({
        listId: activeList._id,
        name,
        clientUpdatedAt,
      });
    } catch (error) {
      Alert.alert(
        "Unable to rename list",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }, [
    activeList,
    applySnapshotUpdate,
    enqueueOperation,
    isOnline,
    renameGroceryList,
    renameListName,
  ]);

  const deleteActiveList = useCallback(() => {
    if (!activeList) {
      return;
    }

    Alert.alert("Delete list?", `Remove "${activeList.name}" and all its items?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void (async () => {
            const clientUpdatedAt = Date.now();
            try {
              if (!isOnline) {
                await applySnapshotUpdate((currentSnapshot) => {
                  const remainingLists = currentSnapshot.groceryLists.filter(
                    (list) => String(list._id) !== String(activeList._id),
                  );
                  const nextActiveId = remainingLists[0]?._id;
                  const nextLists = remainingLists.map((list) => ({
                    ...list,
                    isActive: nextActiveId
                      ? String(list._id) === String(nextActiveId)
                      : false,
                  }));

                  return {
                    ...currentSnapshot,
                    groceryLists: nextLists,
                    groceryItems: currentSnapshot.groceryItems.filter(
                      (item) => String(item.listId) !== String(activeList._id),
                    ),
                  };
                });
                await enqueueOperation({
                  type: "deleteGroceryList",
                  dedupeKey: `deleteGroceryList:${activeList._id}`,
                  payload: {
                    listId: String(activeList._id),
                    clientUpdatedAt,
                  },
                });
                return;
              }

              const result = await deleteGroceryList({
                listId: activeList._id,
                clientUpdatedAt,
              });
              setSelectedListId(result.nextActiveListId);
            } catch (error) {
              Alert.alert(
                "Unable to delete list",
                error instanceof Error ? error.message : "Please try again.",
              );
            }
          })();
        },
      },
    ]);
  }, [activeList, applySnapshotUpdate, deleteGroceryList, enqueueOperation, isOnline]);

  const addSuggestion = useCallback(
    async (suggestion: SearchSuggestion) => {
      const listId = await ensureListReady();
      if (!listId) {
        return;
      }
      const clientUpdatedAt = Date.now();

      try {
        if (!isOnline) {
          await applyOfflineUpsert({
            listId,
            name: suggestion.canonicalName,
            quantity: "1",
            section: normalizeGrocerySection(suggestion.section),
            iconKey: suggestion.iconKey,
          });
          await enqueueOperation({
            type: "upsertGroceryItemFromCatalog",
            dedupeKey: `upsertGroceryItemFromCatalog:${listId}:${suggestion.canonicalName.toLowerCase()}`,
            payload: {
              listId: String(listId),
              ingredientName: suggestion.canonicalName,
              quantity: "1",
              clientUpdatedAt,
            },
          });
        } else {
          await upsertGroceryItemFromCatalog({
            listId,
            ingredientName: suggestion.canonicalName,
            quantity: "1",
            clientUpdatedAt,
          });
        }
        setSearchText("");
      } catch (error) {
        Alert.alert(
          "Unable to add item",
          error instanceof Error ? error.message : "Please try again.",
        );
      }
    },
    [
      applyOfflineUpsert,
      enqueueOperation,
      ensureListReady,
      isOnline,
      upsertGroceryItemFromCatalog,
    ],
  );

  const addManualItem = useCallback(async () => {
    const name = searchText.trim();
    if (!name) {
      return;
    }

    const listId = await ensureListReady();
    if (!listId) {
      return;
    }

    const clientUpdatedAt = Date.now();
    try {
      if (!isOnline) {
        await applyOfflineUpsert({
          listId,
          name,
          quantity: "1",
          section: "uncategorized",
          iconKey: "other",
        });
        await enqueueOperation({
          type: "createManualGroceryItem",
          dedupeKey: `createManualGroceryItem:${listId}:${name.toLowerCase()}`,
          payload: {
            listId: String(listId),
            name,
            quantity: "1",
            section: "uncategorized",
            clientUpdatedAt,
          },
        });
      } else {
        await createManualGroceryItem({
          listId,
          name,
          quantity: "1",
          section: "uncategorized",
          clientUpdatedAt,
        });
      }
      setSearchText("");
    } catch (error) {
      Alert.alert(
        "Unable to add item",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }, [
    applyOfflineUpsert,
    createManualGroceryItem,
    enqueueOperation,
    ensureListReady,
    isOnline,
    searchText,
  ]);

  const onToggleItem = useCallback(
    async (item: Doc<"grocery_items">) => {
      const nextChecked = !item.isChecked;
      const clientUpdatedAt = Date.now();
      try {
        if (!isOnline) {
          await applySnapshotUpdate((currentSnapshot) => ({
            ...currentSnapshot,
            groceryItems: currentSnapshot.groceryItems.map((candidate) =>
              String(candidate._id) === String(item._id)
                ? { ...candidate, isChecked: nextChecked, updatedAt: clientUpdatedAt }
                : candidate,
            ),
          }));
          await enqueueOperation({
            type: "toggleGroceryItemChecked",
            dedupeKey: `toggleGroceryItemChecked:${item._id}`,
            payload: {
              itemId: String(item._id),
              isChecked: nextChecked,
              clientUpdatedAt,
            },
          });
          return;
        }

        await toggleGroceryItemChecked({
          itemId: item._id,
          isChecked: nextChecked,
          clientUpdatedAt,
        });
      } catch (error) {
        Alert.alert(
          "Unable to update item",
          error instanceof Error ? error.message : "Please try again.",
        );
      }
    },
    [applySnapshotUpdate, enqueueOperation, isOnline, toggleGroceryItemChecked],
  );

  const onCycleSection = useCallback(
    async (item: Doc<"grocery_items">) => {
      const currentSection = normalizeGrocerySection(item.section);
      const currentIndex = DISPLAY_SECTION_ORDER.indexOf(currentSection);
      const nextSection = DISPLAY_SECTION_ORDER[(currentIndex + 1) % DISPLAY_SECTION_ORDER.length];
      const clientUpdatedAt = Date.now();

      try {
        if (!isOnline) {
          await applySnapshotUpdate((currentSnapshot) => ({
            ...currentSnapshot,
            groceryItems: currentSnapshot.groceryItems.map((candidate) =>
              String(candidate._id) === String(item._id)
                ? { ...candidate, section: nextSection, updatedAt: clientUpdatedAt }
                : candidate,
            ),
          }));
          await enqueueOperation({
            type: "updateGroceryItem",
            dedupeKey: `updateGroceryItem:section:${item._id}`,
            payload: {
              itemId: String(item._id),
              section: nextSection,
              clientUpdatedAt,
            },
          });
          return;
        }

        await updateGroceryItem({
          itemId: item._id,
          section: nextSection,
          clientUpdatedAt,
        });
      } catch (error) {
        Alert.alert(
          "Unable to move item",
          error instanceof Error ? error.message : "Please try again.",
        );
      }
    },
    [applySnapshotUpdate, enqueueOperation, isOnline, updateGroceryItem],
  );

  const onRemoveItem = useCallback(
    (item: Doc<"grocery_items">) => {
      Alert.alert("Remove item?", `Delete "${item.name}" from this list?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void (async () => {
              try {
                if (!isOnline) {
                  await applySnapshotUpdate((currentSnapshot) => ({
                    ...currentSnapshot,
                    groceryItems: currentSnapshot.groceryItems.filter(
                      (candidate) => String(candidate._id) !== String(item._id),
                    ),
                  }));
                  await enqueueOperation({
                    type: "removeGroceryItem",
                    dedupeKey: `removeGroceryItem:${item._id}`,
                    payload: {
                      itemId: String(item._id),
                    },
                  });
                  return;
                }

                await removeGroceryItem({
                  itemId: item._id,
                });
              } catch (error) {
                Alert.alert(
                  "Unable to remove item",
                  error instanceof Error ? error.message : "Please try again.",
                );
              }
            })();
          },
        },
      ]);
    },
    [applySnapshotUpdate, enqueueOperation, isOnline, removeGroceryItem],
  );

  const isLoading = userStatus === "loading";
  const isError = userStatus === "error";
  const hasLists = listSummaries.length > 0;
  const hasItems = filteredItems.length > 0;

  if (isLoading) {
    return (
      <View style={[styles.stateContainer, { paddingTop: insets.top }]}>
        <Text style={styles.title}>Groceries</Text>
        <Text style={styles.subtitle}>Loading your shopping setup...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.stateContainer, { paddingTop: insets.top }]}>
        <Text style={styles.title}>Groceries</Text>
        <Text style={styles.errorText}>{errorMessage ?? "Unable to set up groceries."}</Text>
        <Pressable onPress={retry} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.warmBackground} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Groceries</Text>
        <Text style={styles.subtitle}>
          Search ingredients and keep everything organized by aisle.
        </Text>
        {!isOnline ? <Text style={styles.offlineBadge}>Offline mode</Text> : null}

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Create list</Text>
          <View style={styles.inlineRow}>
            <View style={styles.inputFlex}>
              <TextInput
                value={newListName}
                onChangeText={setNewListName}
                placeholder="Weekend prep list"
              />
            </View>
            <Pressable onPress={onCreateList} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Create</Text>
            </Pressable>
          </View>
        </View>

        {hasLists ? (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Lists</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.listChipRow}>
              {listSummaries.map((list) => {
                const selected = activeList && String(activeList._id) === String(list._id);
                return (
                  <Pressable
                    key={String(list._id)}
                    style={[styles.listChip, selected && styles.listChipActive]}
                    onPress={() => onSelectList(list._id)}
                  >
                    <Text style={[styles.listChipText, selected && styles.listChipTextActive]}>
                      {list.name} ({list.itemCount})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {activeList ? (
              <>
                <Text style={styles.fieldLabel}>Rename active list</Text>
                <View style={styles.inlineRow}>
                  <View style={styles.inputFlex}>
                    <TextInput
                      value={renameListName}
                      onChangeText={setRenameListName}
                      placeholder="List name"
                    />
                  </View>
                  <Pressable onPress={onRenameActiveList} style={styles.secondaryButton}>
                    <Text style={styles.secondaryButtonText}>Save</Text>
                  </Pressable>
                  <Pressable onPress={deleteActiveList} style={styles.dangerButton}>
                    <Text style={styles.dangerButtonText}>Delete</Text>
                  </Pressable>
                </View>
              </>
            ) : null}
          </View>
        ) : (
          <View style={styles.panel}>
            <Text style={styles.emptyText}>
              {isOnline
                ? "Create your first grocery list to start adding ingredients."
                : "Go online once to initialize your grocery lists."}
            </Text>
          </View>
        )}

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Ingredient search</Text>
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search ingredients..."
          />
          {searchText.trim().length > 0 ? (
            <Pressable onPress={addManualItem} style={styles.manualAddButton}>
              <Text style={styles.manualAddText}>
                Add {`"${searchText.trim()}"`} as manual item
              </Text>
            </Pressable>
          ) : null}

          {suggestions.length > 0 ? (
            <View style={styles.suggestionWrap}>
              {suggestions.map((suggestion) => (
                <Pressable
                  key={`${suggestion.canonicalName}-${suggestion.matchText}`}
                  style={styles.suggestionChip}
                  onPress={() => addSuggestion(suggestion)}
                >
                  <Text style={styles.suggestionTitle}>{suggestion.canonicalName}</Text>
                  <Text style={styles.suggestionMeta}>
                    {GROCERY_SECTION_LABELS[normalizeGrocerySection(suggestion.section)]}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Items</Text>
          {!hasItems ? (
            <Text style={styles.emptyText}>
              {hasLists
                ? "No items yet. Search and add ingredients above."
                : "Create or load a grocery list first."}
            </Text>
          ) : (
            <SectionList
              sections={groupedSections}
              keyExtractor={(item) => String(item._id)}
              scrollEnabled={false}
              renderSectionHeader={({ section }) => (
                <Text style={styles.sectionHeader}>{section.title}</Text>
              )}
              renderItem={({ item }) => (
                <View style={styles.itemRow}>
                  <Pressable
                    style={[styles.checkbox, item.isChecked && styles.checkboxChecked]}
                    onPress={() => onToggleItem(item)}
                  >
                    <Text style={styles.checkboxText}>{item.isChecked ? "✓" : ""}</Text>
                  </Pressable>

                  <View style={styles.itemContent}>
                    <Text style={[styles.itemName, item.isChecked && styles.itemNameChecked]}>
                      {item.name}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {item.quantity}
                      {item.unit ? ` ${item.unit}` : ""}
                    </Text>
                  </View>

                  <Pressable style={styles.sectionChip} onPress={() => onCycleSection(item)}>
                    <Text style={styles.sectionChipText}>
                      {GROCERY_SECTION_LABELS[normalizeGrocerySection(item.section)]}
                    </Text>
                  </Pressable>

                  <Pressable style={styles.itemDeleteButton} onPress={() => onRemoveItem(item)}>
                    <Text style={styles.itemDeleteText}>Delete</Text>
                  </Pressable>
                </View>
              )}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  warmBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FFF9F1",
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl * 2,
    gap: spacing.md,
  },
  stateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  offlineBadge: {
    ...typography.caption,
    color: colors.textInverse,
    backgroundColor: colors.cookFab,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    alignSelf: "flex-start",
    overflow: "hidden",
  },
  panel: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 18,
    padding: spacing.md,
    gap: spacing.sm,
  },
  panelTitle: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  inputFlex: {
    flex: 1,
  },
  primaryButton: {
    backgroundColor: colors.coral,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  primaryButtonText: {
    ...typography.label,
    color: colors.textInverse,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    ...typography.label,
    color: colors.textPrimary,
  },
  dangerButton: {
    backgroundColor: colors.errorLight,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.error,
  },
  dangerButtonText: {
    ...typography.label,
    color: colors.error,
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  listChipRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  listChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  listChipActive: {
    backgroundColor: colors.coral,
    borderColor: colors.coralDark,
  },
  listChipText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: "700",
  },
  listChipTextActive: {
    color: colors.textInverse,
  },
  manualAddButton: {
    alignSelf: "flex-start",
    backgroundColor: colors.secondaryLight,
    borderRadius: 10,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  manualAddText: {
    ...typography.caption,
    color: colors.secondaryDark,
    fontWeight: "700",
  },
  suggestionWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  suggestionChip: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 2,
  },
  suggestionTitle: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: "700",
  },
  suggestionMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
  },
  sectionHeader: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondaryDark,
  },
  checkboxText: {
    ...typography.label,
    color: colors.textInverse,
    fontWeight: "800",
  },
  itemContent: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  itemNameChecked: {
    textDecorationLine: "line-through",
    color: colors.textSecondary,
  },
  itemMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sectionChip: {
    borderRadius: 999,
    backgroundColor: "#FFF0DA",
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  sectionChipText: {
    ...typography.caption,
    color: "#A96216",
    fontWeight: "700",
    fontSize: 11,
  },
  itemDeleteButton: {
    borderRadius: 8,
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    backgroundColor: colors.errorLight,
  },
  itemDeleteText: {
    ...typography.caption,
    color: colors.error,
    fontWeight: "700",
    fontSize: 11,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  errorText: {
    ...typography.body,
    color: colors.error,
    textAlign: "center",
  },
  retryButton: {
    marginTop: spacing.sm,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.coral,
  },
  retryButtonText: {
    ...typography.label,
    color: colors.textInverse,
  },
});
