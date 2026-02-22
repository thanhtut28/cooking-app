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
import Svg, { Path } from "react-native-svg";

import { GemBadge } from "@/components/ui/chunky";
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
      translateY.value = withTiming(3, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   };

   const handlePressOut = () => {
      translateY.value = withTiming(0, { duration: 120 });
   };

   return (
      <Animated.View
         entering={FadeInUp.delay(enterDelay).duration(300).easing(Easing.out(Easing.cubic))}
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

                  <GemBadge
                     count={recipeCount}
                     color={color}
                     colorDark={colorDark}
                     size={30}
                     style={styles.gemContainer}
                  />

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
      height: 83,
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
      gap: 1,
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
      justifyContent: "center",
      alignItems: "center",
   },
   chevron: {
      marginLeft: -spacing.xs,
      opacity: 0.8,
   },
});
