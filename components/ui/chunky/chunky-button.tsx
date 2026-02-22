import * as Haptics from "expo-haptics";
import { memo, useCallback } from "react";
import {
   Platform,
   Pressable,
   StyleSheet,
   Text,
   View,
   type StyleProp,
   type TextStyle,
   type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { colors } from "@/constants/colors";
import { typography } from "@/constants/typography";
import { deriveDepthPitColors } from "@/lib/utils/depth-colors";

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
   children?: React.ReactNode;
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
   children,
}: ChunkyButtonProps) {
   const translateY = useSharedValue(0);
   const resolvedDepth = Math.max(depth, 3);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = useCallback(() => {
      if (disabled) {
         return;
      }
      translateY.value = withTiming(resolvedDepth, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(hapticStyle);
      }
   }, [disabled, hapticStyle, resolvedDepth, translateY]);

   const handlePressOut = useCallback(() => {
      translateY.value = withTiming(0, { duration: 120 });
   }, [translateY]);

   const defaultLedge = color === colors.coral ? colors.coralDark : "#D0D0D0";
   const resolvedLedgeColor = ledgeColor || defaultLedge;
   const { pitFill, pitBorder } = deriveDepthPitColors(resolvedLedgeColor);
   const glossOpacity = glossVariant === "header" ? 0.22 : 0.25;
   const bevelHeight = Math.max(3, resolvedDepth);
   const contentBottomOffset = Math.max(1, resolvedDepth - 3);
   const innerRadius = Math.max(radius - 2, 0);
   const glossInset = Math.max(3, Math.min(5, Math.round(radius * 0.15)));
   const glossRadius = Math.max(innerRadius - glossInset, 0);
   const baseGlossHeight = Math.max(14, Math.min(24, height * 0.36));
   const glossMinHeightForRoundness = glossRadius * 2;
   const glossMaxHeight = Math.max(18, Math.floor(height * 0.62));
   const glossHeight = Math.min(
      glossMaxHeight,
      Math.max(baseGlossHeight, glossMinHeightForRoundness),
   );
   const contentPaddingTop = Math.max(1, Math.min(3, Math.round(height * 0.04)));
   const contentPaddingHorizontal = Math.max(4, Math.min(8, Math.round(radius * 0.3)));

   const flattenedTextStyle = StyleSheet.flatten([
      styles.text,
      { color: textColor },
      textStyle,
   ]) as TextStyle;
   const resolvedFontSize =
      typeof flattenedTextStyle?.fontSize === "number" ? flattenedTextStyle.fontSize : undefined;
   const minSafeLineHeight =
      resolvedFontSize !== undefined ? Math.ceil(resolvedFontSize * 1.25) : undefined;
   const existingLineHeight =
      typeof flattenedTextStyle?.lineHeight === "number"
         ? flattenedTextStyle.lineHeight
         : undefined;
   const textLineHeight =
      minSafeLineHeight !== undefined
         ? existingLineHeight !== undefined
            ? Math.max(existingLineHeight, minSafeLineHeight)
            : minSafeLineHeight
         : existingLineHeight;
   const resolvedTextStyle =
      textLineHeight !== undefined
         ? ([flattenedTextStyle, { lineHeight: textLineHeight }] as StyleProp<TextStyle>)
         : flattenedTextStyle;

   return (
      <Pressable
         onPress={onPress}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         disabled={disabled}
         style={[
            styles.wrapper,
            style,
            { height: height + resolvedDepth, opacity: disabled ? 0.6 : 1 },
         ]}
      >
         <View
            style={[
               styles.hole,
               {
                  top: resolvedDepth,
                  borderRadius: radius,
                  backgroundColor: pitFill,
                  borderColor: pitBorder,
               },
            ]}
         />
         <Animated.View
            style={[
               styles.body,
               {
                  height,
                  borderRadius: radius,
                  backgroundColor: color,
                  borderColor: resolvedLedgeColor,
               },
               animatedStyle,
               bodyStyle,
            ]}
         >
            <View
               style={[
                  styles.buttonGloss,
                  {
                     opacity: glossOpacity,
                     top: glossInset,
                     left: glossInset,
                     right: glossInset,
                     height: glossHeight,
                     borderRadius: glossRadius,
                  },
               ]}
            />

            <View
               style={[
                  styles.content,
                  {
                     gap: contentGap,
                     marginBottom: contentBottomOffset,
                     paddingTop: contentPaddingTop,
                     paddingHorizontal: contentPaddingHorizontal,
                  },
               ]}
            >
               {children ? (
                  children
               ) : (
                  <>
                     {leftAccessory}
                     {title ? <Text style={resolvedTextStyle}>{title}</Text> : null}
                  </>
               )}
            </View>

            <View
               style={[
                  styles.buttonBevel,
                  { backgroundColor: resolvedLedgeColor, height: bevelHeight },
               ]}
            />
         </Animated.View>
      </Pressable>
   );
}

export const ChunkyButton = memo(ChunkyButtonComponent);

const styles = StyleSheet.create({
   wrapper: {
      width: "100%",
   },
   hole: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      borderWidth: 2,
   },
   body: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      borderWidth: 2,
      borderBottomWidth: 0,
      overflow: "hidden",
      alignItems: "center",
      justifyContent: "center",
   },
   buttonGloss: {
      position: "absolute",
      backgroundColor: "rgba(255,255,255,0.4)",
      zIndex: 1,
   },
   content: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
   },
   buttonBevel: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 1,
   },
   text: {
      ...typography.label,
      fontSize: 15,
      fontWeight: "800",
      letterSpacing: 0.5,
   },
});
