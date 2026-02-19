import { memo } from "react";
import { StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";

import { ChunkyButton } from "@/components/ui/chunky/chunky-button";
import { colors } from "@/constants/colors";

interface ChunkyBackButtonProps {
   onPress: () => void;
   style?: object;
   label?: string;
}

function ChunkyBackButtonComponent({ onPress, style, label = "Back" }: ChunkyBackButtonProps) {
   return (
      <ChunkyButton
         title={label}
         onPress={onPress}
         color="#FFFFFF"
         ledgeColor="#E8E8E8"
         textColor={colors.textPrimary}
         style={[styles.container, style]}
         radius={18}
         depth={3}
         height={41}
         contentGap={2}
         leftAccessory={
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
               <Path
                  d="M15 18L9 12L15 6"
                  stroke={colors.textPrimary}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
               />
            </Svg>
         }
         textStyle={styles.label}
      />
   );
}

export const ChunkyBackButton = memo(ChunkyBackButtonComponent);

const styles = StyleSheet.create({
   container: {
      width: 90,
   },
   label: {
      fontSize: 14,
      letterSpacing: -0.2,
   },
});
