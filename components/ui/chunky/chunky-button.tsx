import * as Haptics from "expo-haptics";
import { memo, useCallback } from "react";
import {
   Platform,
   Pressable,
   StyleSheet,
   Text,
   type StyleProp,
   type TextStyle,
   type ViewStyle,
   View,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { GlossOverlay } from "@/components/ui/chunky/gloss-overlay";
import { colors } from "@/constants/colors";
import { typography } from "@/constants/typography";

interface ChunkyButtonProps {
   title: string;
   onPress: () => void;
   color?: string;
   ledgeColor?: string;
   textColor?: string;
   style?: StyleProp<ViewStyle>;
   bodyStyle?: StyleProp<ViewStyle>;
   textStyle?: StyleProp<TextStyle>;
   disabled?: boolean;
   height?: number;
   radius?: number;
   depth?: number;
   leftAccessory?: React.ReactNode;
   contentGap?: number;
   glossVariant?: "button" | "header";
   hapticStyle?: Haptics.ImpactFeedbackStyle;
}

function ChunkyButtonComponent({
   title,
   onPress,
   color = colors.coral,
   ledgeColor,
   textColor = "white",
   style,
   bodyStyle,
   textStyle,
   disabled = false,
   height = 52,
   radius = 16,
   depth = 4,
   leftAccessory,
   contentGap = 4,
   glossVariant = "button",
   hapticStyle = Haptics.ImpactFeedbackStyle.Medium,
}: ChunkyButtonProps) {
   const translateY = useSharedValue(0);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = useCallback(() => {
      if (disabled) {
         return;
      }
      translateY.value = withTiming(depth, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(hapticStyle);
      }
   }, [depth, disabled, hapticStyle, translateY]);

   const handlePressOut = useCallback(() => {
      translateY.value = withTiming(0, { duration: 120 });
   }, [translateY]);

   const defaultLedge = color === colors.coral ? colors.coralDark : "#D0D0D0";

   return (
      <Pressable
         onPress={onPress}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         disabled={disabled}
         style={[styles.wrapper, { height, opacity: disabled ? 0.6 : 1 }, style]}
      >
         <View
            style={[
               styles.ledge,
               {
                  top: depth,
                  borderRadius: radius,
                  backgroundColor: ledgeColor || defaultLedge,
               },
            ]}
         />
         <Animated.View
            style={[
               styles.body,
               {
                  marginBottom: depth,
                  borderRadius: radius,
                  backgroundColor: color,
               },
               animatedStyle,
               bodyStyle,
            ]}
         >
            <GlossOverlay variant={glossVariant} />
            <View style={[styles.content, { gap: contentGap }]}>
               {leftAccessory}
               <Text style={[styles.text, { color: textColor }, textStyle]}>{title}</Text>
            </View>
         </Animated.View>
      </Pressable>
   );
}

export const ChunkyButton = memo(ChunkyButtonComponent);

const styles = StyleSheet.create({
   wrapper: {
      width: "100%",
   },
   ledge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
   },
   body: {
      flex: 1,
      borderWidth: 1.5,
      borderColor: "rgba(255,255,255,0.2)",
      overflow: "hidden",
      alignItems: "center",
      justifyContent: "center",
   },
   content: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
   },
   text: {
      ...typography.label,
      fontSize: 15,
      fontWeight: "800",
      letterSpacing: 0.5,
   },
});
