import * as Haptics from "expo-haptics";
import { useCallback } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { deriveDepthPitColors } from "@/lib/utils/depth-colors";

function BookmarkIcon({ active, size = 22 }: { active: boolean; size?: number }) {
   const bookFill = active ? "#F2D57E" : "#D8DEE8";
   const bookStroke = active ? "#D5A73D" : "#9DA8BA";
   const ribbonFill = active ? "#EFA072" : "#A8B3C5";

   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M6.2 3.6h11.6c1 0 1.8.8 1.8 1.8v14.8l-7.6-3.8-7.6 3.8V5.4c0-1 .8-1.8 1.8-1.8z"
            fill={bookFill}
            stroke={bookStroke}
            strokeWidth={1.4}
         />
         <Path d="M15.5 3.6v9.2l-3.5-2-3.5 2V3.6z" fill={ribbonFill} />
         <Path
            d="M8.1 6.4h6.2M8.1 8.8h4.6"
            stroke="white"
            strokeWidth={1}
            strokeLinecap="round"
            strokeOpacity={0.7}
         />
      </Svg>
   );
}

export function GamifiedBookmarkButton({
   active,
   onPress,
}: {
   active: boolean;
   onPress: () => void;
}) {
   const buttonDepth = 3;
   const buttonHeight = 42;
   const translateY = useSharedValue(0);
   const ledgeColor = active ? "#D8B244" : "#B9C2D1";
   const { pitFill, pitBorder } = deriveDepthPitColors(ledgeColor);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = useCallback(() => {
      translateY.value = withTiming(buttonDepth, { duration: 70 });
      if (Platform.OS === "ios") {
         void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
   }, [buttonDepth, translateY]);

   const handlePressOut = useCallback(() => {
      translateY.value = withTiming(0, { duration: 120 });
   }, [translateY]);

   return (
      <Pressable
         onPress={onPress}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         accessibilityRole="button"
         accessibilityLabel="Assign cookbooks"
         style={[styles.headerBookmarkButton, { height: buttonHeight + buttonDepth }]}
      >
         <View
            style={[
               styles.headerBookmarkButtonHole,
               { top: buttonDepth, backgroundColor: pitFill, borderColor: pitBorder },
            ]}
         />
         <Animated.View
            style={[
               styles.headerBookmarkButtonBody,
               active && styles.headerBookmarkButtonBodyActive,
               { height: buttonHeight },
               animatedStyle,
            ]}
         >
            <View style={styles.headerBookmarkButtonGloss} />
            <View style={styles.headerBookmarkIconContent}>
               <BookmarkIcon active={active} />
            </View>
            <View style={[styles.headerBookmarkButtonBevel, { backgroundColor: ledgeColor }]} />
         </Animated.View>
      </Pressable>
   );
}

const styles = StyleSheet.create({
   headerBookmarkButton: {
      width: 48,
   },
   headerBookmarkButtonHole: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: 14,
      borderWidth: 1,
   },
   headerBookmarkButtonBody: {
      borderRadius: 14,
      backgroundColor: "#E5EAF3",
      borderWidth: 1.5,
      borderColor: "#CBD3E1",
      overflow: "hidden",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
   },
   headerBookmarkButtonBodyActive: {
      backgroundColor: "#FDF0BE",
      borderColor: "#E6C96C",
   },
   headerBookmarkButtonGloss: {
      position: "absolute",
      top: 4,
      left: 4,
      right: 4,
      height: 14,
      borderRadius: 8,
      backgroundColor: "rgba(255,255,255,0.15)",
   },
   headerBookmarkIconContent: {
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
   },
   headerBookmarkButtonBevel: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: 4,
   },
});
