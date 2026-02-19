import { memo } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { typography } from "@/constants/typography";

interface GemBadgeProps {
   count: number;
   color: string;
   colorDark: string;
   style?: StyleProp<ViewStyle>;
   size?: number;
}

function GemBadgeComponent({ count, color, colorDark, style, size = 44 }: GemBadgeProps) {
   const scale = size / 44;

   return (
      <View style={[styles.container, { width: size, height: size }, style]}>
         <Svg width={size} height={size} viewBox="0 0 44 44" fill="none">
            <Circle cx={22} cy={26} r={18} fill="rgba(0,0,0,0.12)" />
            <Rect x={6} y={10} width={32} height={30} rx={14} fill={colorDark} />
            <Rect x={6} y={6} width={32} height={30} rx={14} fill={color} />
            <Path
               d="M12 12C12 10 16 8 22 8C28 8 32 10 32 12"
               stroke="white"
               strokeWidth={3}
               strokeLinecap="round"
               opacity={0.3}
            />
            <Circle cx={31} cy={13} r={1.5} fill="white" opacity={0.7} />
            <Circle cx={29} cy={15} r={0.8} fill="white" opacity={0.4} />
         </Svg>
         <View style={styles.textOverlay}>
            <Text style={[styles.text, { fontSize: 16 * scale }]}>{count}</Text>
         </View>
      </View>
   );
}

export const GemBadge = memo(GemBadgeComponent);

const styles = StyleSheet.create({
   container: {
      justifyContent: "center",
      alignItems: "center",
   },
   textOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 6,
      alignItems: "center",
      justifyContent: "center",
   },
   text: {
      ...typography.bodyBold,
      color: "white",
      textShadowColor: "rgba(0,0,0,0.25)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
   },
});
