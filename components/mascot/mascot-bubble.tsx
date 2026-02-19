import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

export const MascotBubble = memo(function MascotBubble({
  message,
}: {
  message: string;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.ledge} />
      <View style={styles.body}>
        <Text style={styles.text}>{message}</Text>
      </View>
      <View style={styles.pointer} />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 64,
    justifyContent: "center",
  },
  ledge: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 2,
    bottom: 0,
    borderRadius: 18,
    backgroundColor: "#DCDCDC",
  },
  body: {
    minHeight: 58,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  text: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 19,
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  pointer: {
    position: "absolute",
    left: -8,
    top: 20,
    width: 16,
    height: 16,
    backgroundColor: "#FFFFFF",
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
    transform: [{ rotate: "45deg" }],
  },
});
