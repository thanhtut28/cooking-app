import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

const narratorColorConfig = {
   textOnPrimary: colors.textAccent,
   uiBorder: colors.brown,
   bubbleBackground: colors.cream,
   bubbleGloss: "rgba(255,255,255,0.7)",
} as const;

export const MascotBubble = memo(function MascotBubble({ message }: { message: string }) {
   return (
      <View style={styles.container}>
         <View style={styles.body}>
            <View style={styles.glossOverlay} />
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
      position: "relative",
   },
   body: {
      minHeight: 58,
      borderRadius: 16,
      backgroundColor: narratorColorConfig.bubbleBackground,
      borderWidth: 3,
      borderColor: narratorColorConfig.uiBorder,
      borderBottomWidth: 6,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      marginBottom: 4,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      overflow: "hidden",
   },
   glossOverlay: {
      position: "absolute",
      top: 3,
      left: 3,
      right: 3,
      height: "35%",
      backgroundColor: narratorColorConfig.bubbleGloss,
      borderRadius: 10,
      pointerEvents: "none",
      zIndex: 0,
   },
   text: {
      ...typography.body,
      fontSize: 14,
      lineHeight: 20,
      color: narratorColorConfig.textOnPrimary,
      fontWeight: "700",
      flex: 1,
      zIndex: 1,
   },
   pointer: {
      position: "absolute",
      left: -6,
      top: 24,
      width: 14,
      height: 14,
      backgroundColor: narratorColorConfig.bubbleBackground,
      borderLeftWidth: 3,
      borderBottomWidth: 3,
      borderColor: narratorColorConfig.uiBorder,
      transform: [{ rotate: "45deg" }],
      zIndex: 2,
   },
});
