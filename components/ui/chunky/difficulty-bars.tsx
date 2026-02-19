import { memo } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colors } from "@/constants/colors";

interface DifficultyBarsProps {
   difficulty: string;
   isDark?: boolean;
   style?: StyleProp<ViewStyle>;
   compact?: boolean;
}

function DifficultyBarsComponent({
   difficulty,
   isDark = false,
   style,
   compact = false,
}: DifficultyBarsProps) {
   const activeBars = difficulty === "easy" ? 1 : difficulty === "medium" ? 2 : 3;
   const activeColor =
      difficulty === "easy" ? colors.green : difficulty === "medium" ? colors.gold : colors.coral;

   return (
      <View
         style={[
            styles.container,
            compact && styles.containerCompact,
            isDark && { backgroundColor: "rgba(0,0,0,0.15)", borderColor: "rgba(255,255,255,0.2)" },
            style,
         ]}
      >
         {[1, 2, 3].map(bar => (
            <View
               key={bar}
               style={[
                  styles.bar,
                  {
                     height: 6 + bar * 4,
                     backgroundColor:
                        bar <= activeBars
                           ? activeColor
                           : isDark
                             ? "rgba(255,255,255,0.2)"
                             : compact
                               ? "rgba(0,0,0,0.05)"
                               : "rgba(0,0,0,0.1)",
                  },
               ]}
            />
         ))}
      </View>
   );
}

export const DifficultyBars = memo(DifficultyBarsComponent);

const styles = StyleSheet.create({
   container: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 4,
      backgroundColor: "#F8F8F8",
      padding: 8,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#EAEAEA",
   },
   containerCompact: {
      backgroundColor: "transparent",
      borderWidth: 0,
      paddingHorizontal: 0,
      paddingVertical: 0,
   },
   bar: {
      width: 6,
      borderRadius: 2,
   },
});
