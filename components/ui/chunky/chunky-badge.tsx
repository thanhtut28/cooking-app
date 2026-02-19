import { colors } from "@/constants/colors";
import { typography } from "@/constants/typography";
import { memo, ReactNode } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { GlossOverlay } from "./gloss-overlay";

interface ChunkyBadgeProps {
   label: string;
   color?: string;
   ledgeColor?: string;
   style?: StyleProp<ViewStyle>;
   variant?: "pill" | "rect";
   size?: "sm" | "md";
   icon?: ReactNode;
}

function StatusIcon({ label, size = 12 }: { label: string; size?: number }) {
   if (label.toLowerCase() === "high") {
      return (
         <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
               d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z"
               fill="white"
               opacity={0.9}
            />
            <Path
               d="M9 12l2 2 4-4"
               stroke={colors.green}
               strokeWidth={3}
               strokeLinecap="round"
               strokeLinejoin="round"
            />
         </Svg>
      );
   }
   if (label.toLowerCase() === "medium") {
      return (
         <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
               d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
               fill="white"
               opacity={0.9}
            />
         </Svg>
      );
   }
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Circle cx={12} cy={12} r={10} fill="white" opacity={0.9} />
         <Path
            d="M12 16v-4m0-4h.01"
            stroke={colors.coral}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
      </Svg>
   );
}

function ChunkyBadgeComponent({
   label,
   color = colors.coral,
   ledgeColor = colors.coralDark,
   style,
   variant = "pill",
   size = "md",
   icon,
}: ChunkyBadgeProps) {
   const isSm = size === "sm";

   return (
      <View style={[styles.container, style]}>
         <View
            style={[
               styles.ledge,
               { backgroundColor: ledgeColor },
               variant === "pill" ? styles.pillRadius : styles.rectRadius,
            ]}
         />
         <View
            style={[
               styles.body,
               { backgroundColor: color },
               variant === "pill" ? styles.pillRadius : styles.rectRadius,
               isSm && styles.bodySm,
            ]}
         >
            <GlossOverlay variant="button" />
            <View style={styles.content}>
               <StatusIcon label={label} size={isSm ? 12 : 14} />
               <Text style={[styles.text, isSm && styles.textSm]}>{label.toUpperCase()}</Text>
            </View>
            <View style={styles.rimLight} />
         </View>
      </View>
   );
}

export const ChunkyBadge = memo(ChunkyBadgeComponent);

const styles = StyleSheet.create({
   container: {
      paddingBottom: 2,
      alignSelf: "flex-start",
   },
   ledge: {
      position: "absolute",
      top: 2,
      left: 0,
      right: 0,
      bottom: 0,
   },
   body: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1.2,
      borderColor: "rgba(255,255,255,0.3)",
      overflow: "hidden",
   },
   bodySm: {
      paddingHorizontal: 8,
      paddingVertical: 2,
   },
   content: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
   },
   pillRadius: {
      borderRadius: 999,
   },
   rectRadius: {
      borderRadius: 10,
   },
   text: {
      ...typography.label,
      color: "white",
      fontWeight: "900",
      fontSize: 11,
      letterSpacing: 0.5,
      textShadowColor: "rgba(0,0,0,0.2)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
   },
   textSm: {
      fontSize: 10,
   },
   rimLight: {
      position: "absolute",
      top: 0,
      left: 10,
      right: 10,
      height: 1,
      backgroundColor: "white",
      opacity: 0.4,
   },
});
