import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, { FadeInDown, FadeOutUp, ZoomIn } from "react-native-reanimated";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

export interface StepChecklistItemState {
  id: string;
  text: string;
  done: boolean;
}

interface StepChecklistProps {
  items: StepChecklistItemState[];
  latestReward:
    | {
        itemId: string;
        xp: number;
        token: number;
        note?: string;
      }
    | null;
  onToggleItem: (itemId: string) => void;
  onEditItem: (itemId: string, nextText: string) => void;
  onDeleteItem: (itemId: string) => void;
  onAddItem: (text: string) => void;
}

const DOUBLE_TAP_WINDOW_MS = 240;

function StepChecklistComponent({
  items,
  latestReward,
  onToggleItem,
  onEditItem,
  onDeleteItem,
  onAddItem,
}: StepChecklistProps) {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");
  const [showTooltip, setShowTooltip] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemDraft, setNewItemDraft] = useState("");
  const singleTapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapRef = useRef<{ itemId: string; at: number } | null>(null);

  const completedCount = useMemo(
    () => items.filter((item) => item.done).length,
    [items],
  );

  const clearSingleTapTimeout = useCallback(() => {
    if (!singleTapTimeoutRef.current) {
      return;
    }
    clearTimeout(singleTapTimeoutRef.current);
    singleTapTimeoutRef.current = null;
  }, []);

  useEffect(
    () => () => {
      clearSingleTapTimeout();
    },
    [clearSingleTapTimeout],
  );

  const handleRowTap = useCallback(
    (itemId: string) => {
      const now = Date.now();
      const lastTap = lastTapRef.current;

      if (lastTap && lastTap.itemId === itemId && now - lastTap.at <= DOUBLE_TAP_WINDOW_MS) {
        clearSingleTapTimeout();
        lastTapRef.current = null;
        setShowTooltip(false);
        setEditingItemId((current) => (current === itemId ? null : current));
        setDraftText("");
        onDeleteItem(itemId);
        return;
      }

      lastTapRef.current = { itemId, at: now };
      clearSingleTapTimeout();
      singleTapTimeoutRef.current = setTimeout(() => {
        onToggleItem(itemId);
        singleTapTimeoutRef.current = null;
      }, DOUBLE_TAP_WINDOW_MS);
    },
    [clearSingleTapTimeout, onDeleteItem, onToggleItem],
  );

  const handleLongPress = useCallback(
    (item: StepChecklistItemState) => {
      clearSingleTapTimeout();
      lastTapRef.current = null;
      setEditingItemId(item.id);
      setDraftText(item.text);
    },
    [clearSingleTapTimeout],
  );

  const handleSubmitEdit = useCallback(() => {
    if (!editingItemId) {
      return;
    }
    const normalized = draftText.trim().replace(/\s+/g, " ");
    if (normalized.length >= 2) {
      onEditItem(editingItemId, normalized);
    }
    setEditingItemId(null);
    setDraftText("");
  }, [draftText, editingItemId, onEditItem]);

  const openAddComposer = useCallback(() => {
    clearSingleTapTimeout();
    lastTapRef.current = null;
    setEditingItemId(null);
    setDraftText("");
    setShowTooltip(false);
    setIsAddingItem(true);
    setNewItemDraft("");
  }, [clearSingleTapTimeout]);

  const closeAddComposer = useCallback(() => {
    setIsAddingItem(false);
    setNewItemDraft("");
  }, []);

  const handleAddItem = useCallback(() => {
    const normalized = newItemDraft.trim().replace(/\s+/g, " ");
    if (normalized.length < 2) {
      return;
    }
    onAddItem(normalized);
    setIsAddingItem(false);
    setNewItemDraft("");
  }, [newItemDraft, onAddItem]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Prep Checklist</Text>
          <Pressable
            style={styles.infoButton}
            onPress={() => setShowTooltip((current) => !current)}
            hitSlop={8}
          >
            <Text style={styles.infoButtonText}>i</Text>
          </Pressable>
        </View>
        <Text style={styles.counter}>{completedCount}/{items.length}</Text>
      </View>

      {showTooltip ? (
        <View style={styles.tooltip}>
          <Text style={styles.tooltipTitle}>Checklist Controls</Text>
          <Text style={styles.tooltipLine}>Tap: check or uncheck</Text>
          <Text style={styles.tooltipLine}>Long press: edit text</Text>
          <Text style={styles.tooltipLine}>Double tap: delete item</Text>
          <Text style={styles.tooltipLine}>Use + Add item for custom tasks</Text>
        </View>
      ) : null}

      <View style={styles.list}>
        {items.map((item) => {
          const isEditing = editingItemId === item.id;
          const showReward = latestReward?.itemId === item.id;

          return (
            <Animated.View
              key={item.id}
              entering={FadeInDown.duration(120)}
              exiting={FadeOutUp.duration(160)}
            >
              <Pressable
                onPress={() => handleRowTap(item.id)}
                onLongPress={() => handleLongPress(item)}
                style={[styles.row, item.done && styles.rowDone]}
              >
                <View style={styles.checkContainer}>
                  <View style={[styles.checkBase, item.done && styles.checkBaseDone]}>
                    {item.done ? (
                      <Animated.Text entering={ZoomIn.duration(120)} style={styles.checkmark}>
                        ✓
                      </Animated.Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.textWrap}>
                  {isEditing ? (
                    <TextInput
                      value={draftText}
                      onChangeText={setDraftText}
                      onBlur={handleSubmitEdit}
                      onSubmitEditing={handleSubmitEdit}
                      autoFocus={true}
                      style={styles.input}
                      returnKeyType="done"
                    />
                  ) : (
                    <Text style={[styles.rowText, item.done && styles.rowTextDone]}>{item.text}</Text>
                  )}
                </View>

                {showReward ? (
                  <Animated.View
                    key={`${item.id}-${latestReward?.token ?? 0}`}
                    entering={FadeInDown.duration(140)}
                    exiting={FadeOutUp.duration(220)}
                    style={styles.rewardPill}
                  >
                    <Text style={styles.rewardText}>
                      {latestReward?.xp && latestReward.xp > 0 ? `+${latestReward.xp} XP` : "0 XP"}
                    </Text>
                    {latestReward?.note ? <Text style={styles.rewardSubtext}>{latestReward.note}</Text> : null}
                  </Animated.View>
                ) : null}
              </Pressable>
            </Animated.View>
          );
        })}

        {isAddingItem ? (
          <View style={styles.addComposer}>
            <TextInput
              value={newItemDraft}
              onChangeText={setNewItemDraft}
              onSubmitEditing={handleAddItem}
              autoFocus={true}
              style={styles.addComposerInput}
              placeholder="Add checklist item"
              placeholderTextColor="#9A8A76"
              returnKeyType="done"
            />
            <View style={styles.addComposerActions}>
              <Pressable onPress={closeAddComposer} style={styles.addActionButton}>
                <Text style={styles.addActionButtonText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleAddItem} style={[styles.addActionButton, styles.addActionPrimary]}>
                <Text style={[styles.addActionButtonText, styles.addActionPrimaryText]}>Add</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable onPress={openAddComposer} style={styles.addItemButton}>
            <Text style={styles.addItemButtonText}>+ Add item</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export const StepChecklist = memo(StepChecklistComponent);

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFDF7",
    borderWidth: 1,
    borderColor: "#F0E7D9",
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  title: {
    ...typography.label,
    color: colors.textPrimary,
    letterSpacing: 0.4,
    fontWeight: "800",
  },
  counter: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  infoButton: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#D1B896",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF7EA",
  },
  infoButtonText: {
    ...typography.caption,
    color: "#7B5F3A",
    fontSize: 11,
    fontWeight: "800",
    lineHeight: 13,
  },
  tooltip: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E7D8C1",
    backgroundColor: "#FFF8EB",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 2,
  },
  tooltipTitle: {
    ...typography.caption,
    color: "#7A5D3D",
    fontWeight: "700",
    fontSize: 11,
    marginBottom: 2,
  },
  tooltipLine: {
    ...typography.caption,
    color: "#84694B",
    fontSize: 11,
    lineHeight: 15,
  },
  list: {
    gap: spacing.xs,
  },
  row: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EFE4D3",
    backgroundColor: "white",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  rowDone: {
    backgroundColor: "#F6FCF4",
    borderColor: "#D8EED0",
  },
  checkContainer: {
    width: 24,
    alignItems: "center",
  },
  checkBase: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#C8B8A5",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF9EF",
  },
  checkBaseDone: {
    borderColor: "#7AB95A",
    backgroundColor: "#7AB95A",
  },
  checkmark: {
    color: "white",
    fontWeight: "900",
    fontSize: 12,
    lineHeight: 14,
  },
  textWrap: {
    flex: 1,
  },
  rowText: {
    ...typography.body,
    color: "#4F3A2A",
    fontSize: 14,
    lineHeight: 20,
  },
  rowTextDone: {
    color: "#5E6E5A",
    textDecorationLine: "line-through",
  },
  input: {
    ...typography.body,
    fontSize: 14,
    color: "#3B2B20",
    paddingVertical: 0,
  },
  rewardPill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: "#F2E8D3",
    borderWidth: 1,
    borderColor: "#E1CF9C",
  },
  rewardText: {
    ...typography.caption,
    fontSize: 11,
    color: "#7F5E20",
    fontWeight: "800",
  },
  rewardSubtext: {
    ...typography.caption,
    color: "#816649",
    fontSize: 10,
    lineHeight: 13,
    fontWeight: "600",
    marginTop: 1,
  },
  addItemButton: {
    minHeight: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#DCCEB7",
    backgroundColor: "#FFF8EB",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  addItemButtonText: {
    ...typography.caption,
    color: "#7A5A36",
    fontWeight: "700",
  },
  addComposer: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E6D6BE",
    backgroundColor: "#FFF8EB",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  addComposerInput: {
    ...typography.body,
    color: "#3B2B20",
    fontSize: 14,
    paddingVertical: 0,
  },
  addComposerActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.xs,
  },
  addActionButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D6C7AF",
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: "#FFFDF7",
  },
  addActionButtonText: {
    ...typography.caption,
    color: "#775E3E",
    fontSize: 12,
    fontWeight: "700",
  },
  addActionPrimary: {
    backgroundColor: "#F4DFC0",
    borderColor: "#D1AE76",
  },
  addActionPrimaryText: {
    color: "#6E4E1D",
  },
});
