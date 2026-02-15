import { type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { borderRadius, spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

type BadgeVariant =
  | "imported"
  | "ai-generated"
  | "easy"
  | "medium"
  | "hard"
  | "xp"
  | "coming-soon";

const VARIANT_STYLES: Record<
  BadgeVariant,
  { bg: string; text: string; opacity: number }
> = {
  imported: { bg: colors.blue, text: colors.blueDark, opacity: 0.15 },
  "ai-generated": { bg: colors.gold, text: colors.goldDark, opacity: 0.15 },
  easy: { bg: colors.green, text: colors.greenDark, opacity: 0.15 },
  medium: { bg: colors.gold, text: colors.goldDark, opacity: 0.15 },
  hard: { bg: colors.red, text: colors.redDark, opacity: 0.15 },
  xp: { bg: colors.gold, text: colors.textInverse, opacity: 1 },
  "coming-soon": { bg: colors.border, text: colors.textSecondary, opacity: 1 },
};

interface BadgeProps {
  label: string;
  variant: BadgeVariant;
  icon?: ReactNode;
}

export function Badge({ label, variant, icon }: BadgeProps) {
  const style = VARIANT_STYLES[variant];
  const isOpaque = style.opacity === 1;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isOpaque
            ? style.bg
            : `${style.bg}${Math.round(style.opacity * 255)
                .toString(16)
                .padStart(2, "0")}`,
        },
      ]}
    >
      {icon}
      <Text style={[styles.label, { color: style.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  label: {
    ...typography.label,
  },
});
