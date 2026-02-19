import { memo } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";

import { colors } from "@/constants/colors";

interface SourceIconProps {
   source: string;
   size?: number;
   style?: StyleProp<ViewStyle>;
   compact?: boolean;
}

function SourceIconComponent({ source, size = 16, style, compact = false }: SourceIconProps) {
   const wrapperSize = compact ? 24 : 36;
   const radius = compact ? 8 : 12;

   return (
      <View
         style={[
            styles.wrapper,
            {
               width: wrapperSize,
               height: wrapperSize,
               borderRadius: radius,
               backgroundColor: source === "imported" ? colors.gold : colors.blue,
            },
            compact && styles.compact,
            style,
         ]}
      >
         <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            {source === "imported" ? (
               <Path
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  stroke="white"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
               />
            ) : (
               <Path
                  d="M12 21l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.18L12 21z"
                  fill="white"
               />
            )}
         </Svg>
      </View>
   );
}

export const SourceIcon = memo(SourceIconComponent);

const styles = StyleSheet.create({
   wrapper: {
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
   },
   compact: {
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
   },
});
