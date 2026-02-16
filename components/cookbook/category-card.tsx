import * as Haptics from "expo-haptics";
import { type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
   Easing,
   FadeInUp,
   useAnimatedStyle,
   useSharedValue,
   withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

function ChevronRight({ color = colors.border }: { color?: string }) {
   return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
         <Path
            d="M9 6L15 12L9 18"
            stroke={color}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
      </Svg>
   );
}

interface CategoryCardProps {
   label: string;
   subtitle: string;
   icon: ReactNode;
   recipeCount: number;
   color: string;
   colorDark: string;
   onPress: () => void;
   enterDelay: number;
}

function GemBadge({
   count,
   color,
   colorDark,
}: {
   count: number;
   color: string;
   colorDark: string;
}) {
   return (
      <View style={styles.gemContainer}>
         <Svg width={44} height={44} viewBox="0 0 44 44" fill="none">
            {/* Ambient Drop Shadow */}
            <Circle cx={22} cy={26} r={18} fill="rgba(0,0,0,0.12)" />

            {/* 3D Ledge (Deep base) */}
            <Rect x={6} y={10} width={32} height={30} rx={14} fill={colorDark} />

            {/* Main Bubbly Gem Body */}
            <Rect x={6} y={6} width={32} height={30} rx={14} fill={color} />

            {/* Glassy Highlight Arc */}
            <Path
               d="M12 12C12 10 16 8 22 8C28 8 32 10 32 12"
               stroke="white"
               strokeWidth={3}
               strokeLinecap="round"
               opacity={0.3}
            />

            {/* Specular Sparkle */}
            <Circle cx={31} cy={13} r={1.5} fill="white" opacity={0.7} />
            <Circle cx={29} cy={15} r={0.8} fill="white" opacity={0.4} />
         </Svg>
         <View style={styles.gemTextOverlay}>
            <Text style={styles.gemText}>{count}</Text>
         </View>
      </View>
   );
}

export function CategoryCard({
   label,
   subtitle,
   icon,
   recipeCount,
   color,
   colorDark,
   onPress,
   enterDelay,
}: CategoryCardProps) {
   const translateY = useSharedValue(0);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = () => {
      translateY.value = withTiming(6, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   };

   const handlePressOut = () => {
      translateY.value = withTiming(0, { duration: 120 });
   };

   return (
      <Animated.View
         entering={FadeInUp.delay(enterDelay)
            .duration(300)
            .easing(Easing.out(Easing.cubic))}
      >
         <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
            <View style={styles.cardWrapper}>
               {/* Clean, Neutral Grey Ledge */}
               <View style={[styles.ledge, { backgroundColor: "#E8E8E8" }]} />
               <Animated.View style={[styles.card, animatedStyle]}>
                  {/* Simple & Beautiful Icon Well */}
                  <View style={styles.iconWell}>{icon}</View>

                  <View style={styles.textSection}>
                     <Text style={styles.label} numberOfLines={1}>
                        {label}
                     </Text>
                     <Text style={styles.subtitle} numberOfLines={1}>
                        {subtitle}
                     </Text>
                  </View>

                  <GemBadge count={recipeCount} color={color} colorDark={colorDark} />

                  <View style={styles.chevron}>
                     <ChevronRight color={`${color}60`} />
                  </View>
               </Animated.View>
            </View>
         </Pressable>
      </Animated.View>
   );
}

const styles = StyleSheet.create({
   cardWrapper: {
      height: 86,
      marginBottom: spacing.xs,
   },
   ledge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 80,
      borderRadius: 22,
   },
   card: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surfaceElevated,
      borderRadius: 22,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      height: 80,
      gap: spacing.md,
      borderWidth: 1.5,
      borderColor: colors.borderLight,
   },
   iconWell: {
      width: 56,
      height: 56,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#FFFFFF",
      borderWidth: 1,
      borderColor: "rgba(0,0,0,0.05)",
   },
   textSection: {
      flex: 1,
      gap: 0,
   },
   label: {
      ...typography.bodyBold,
      fontSize: 18,
      color: colors.textPrimary,
      letterSpacing: -0.3,
   },
   subtitle: {
      ...typography.caption,
      fontSize: 13,
      color: colors.textSecondary,
      opacity: 0.7,
   },
   gemContainer: {
      width: 44,
      height: 44,
      justifyContent: "center",
      alignItems: "center",
   },
   gemTextOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 6, // Depth offset
      alignItems: "center",
      justifyContent: "center",
   },
   gemText: {
      ...typography.bodyBold,
      color: "white",
      fontSize: 16,
      textShadowColor: "rgba(0,0,0,0.25)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
   },
   chevron: {
      marginLeft: -spacing.xs,
      opacity: 0.8,
   },
});
