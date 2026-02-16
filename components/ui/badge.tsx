import { type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { colors } from "../../constants/colors";
import { spacing } from "../../constants/spacing";
import { typography } from "../../constants/typography";

function BadgeGlossOverlay() {
   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 30" preserveAspectRatio="none">
            <Path d="M0 0 Q 50 10 100 0 Z" fill="white" opacity={0.2} />
         </Svg>
      </View>
   );
}

type BadgeVariant = "imported" | "ai-generated" | "easy" | "medium" | "hard" | "xp" | "coming-soon";

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; ledge: string; text: string }> = {
   imported: { bg: colors.blue, ledge: colors.blueDark, text: "white" },
   "ai-generated": { bg: colors.gold, ledge: colors.goldDark, text: "white" },
   easy: { bg: colors.green, ledge: colors.greenDark, text: "white" },
   medium: { bg: colors.gold, ledge: colors.goldDark, text: "white" },
   hard: { bg: colors.red, ledge: colors.redDark, text: "white" },
   xp: { bg: colors.gold, ledge: colors.goldDark, text: "white" },
   "coming-soon": { bg: colors.border, ledge: "#999999", text: "white" },
};

interface BadgeProps {
   label: string;
   variant: BadgeVariant;
   icon?: ReactNode;
}

export function Badge({ label, variant, icon }: BadgeProps) {
   const style = VARIANT_STYLES[variant];

   return (
      <View style={styles.badgeWrapper}>
         <View style={[styles.ledge, { backgroundColor: style.ledge }]} />
         <View style={[styles.badge, { backgroundColor: style.bg }]}>
            <BadgeGlossOverlay />
            {icon}
            <Text style={[styles.label, { color: style.text }]}>{label}</Text>
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   badgeWrapper: {
      height: 22,
      justifyContent: "flex-end",
   },
   ledge: {
      position: "absolute",
      bottom: -1.5,
      left: 0,
      right: 0,
      height: 18,
      borderRadius: 6,
   },
   badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: spacing.sm,
      height: 18,
      borderRadius: 6,
      overflow: "hidden",
   },
   label: {
      ...typography.label,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 0.2,
   },
});
