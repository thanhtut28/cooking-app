import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface ImportHeaderProps {
   onBack: () => void;
}

function ChevronLeft() {
   return (
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
         <Path
            d="M15 18l-6-6 6-6"
            stroke={colors.textPrimary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
      </Svg>
   );
}

function ImportHeaderComponent({ onBack }: ImportHeaderProps) {
   return (
      <View style={styles.header}>
         <Pressable onPress={onBack} style={styles.backButton}>
            <ChevronLeft />
         </Pressable>
         <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Import Recipe</Text>
            <Text style={styles.headerSubtitle}>Browse any recipe site and import</Text>
         </View>
         <View style={styles.backButton} />
      </View>
   );
}

export const ImportHeader = memo(ImportHeaderComponent);

const styles = StyleSheet.create({
   header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
   },
   backButton: {
      width: 40,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
   },
   headerText: {
      alignItems: "center",
      gap: spacing.xxs,
   },
   headerTitle: {
      ...typography.h2,
      color: colors.textPrimary,
   },
   headerSubtitle: {
      ...typography.caption,
      color: colors.textSecondary,
   },
});
