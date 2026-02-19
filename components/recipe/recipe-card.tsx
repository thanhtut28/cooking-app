import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { memo, useCallback } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
   FadeInUp,
   useAnimatedStyle,
   useSharedValue,
   withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { DifficultyBars, SourceIcon } from "@/components/ui/chunky";
import { CuisineFlagIcon } from "@/components/ui/cuisine-flag-icon";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Doc } from "@/convex/_generated/dataModel";
import { getCuisineCountryMeta, getCuisineDisplayName } from "@/lib/utils/cuisine-country";
import { formatTime } from "@/lib/utils/format-time";

const PRESSED_SCALE_DELTA = 0.02;

function GlossOverlay() {
   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         <Svg style={StyleSheet.absoluteFill} viewBox="0 0 400 104" preserveAspectRatio="none">
            {/* Soft Top Curved Highlight */}
            <Path d="M0 0 Q 200 60 400 0 Z" fill="white" opacity={0.06} />

            {/* Shadow Shapes - Deepening the Gloss */}
            <Path d="M40 104 L100 104 L180 0 L120 0 Z" fill="black" opacity={0.04} />
            <Path d="M220 104 L260 104 L320 0 L280 0 Z" fill="black" opacity={0.03} />

            {/* Dynamic Reflection Highlights */}
            <Path d="M-60 104 L40 104 L140 0 L40 0 Z" fill="white" opacity={0.08} />
            <Path d="M120 104 L160 104 L250 0 L210 0 Z" fill="white" opacity={0.05} />
            <Path d="M290 104 L370 104 L440 0 L360 0 Z" fill="white" opacity={0.07} />

            {/* Sharp Top Rim Light */}
            <Path d="M0 0 L 400 0 L 400 2 L 0 2 Z" fill="white" opacity={0.15} />
         </Svg>
      </View>
   );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function TimerIcon() {
   return (
      <View style={styles.timerIconWrapper}>
         <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            {/* Outer Ring with Highlight */}
            <Path d="M12 21a9 9 0 100-18 9 9 0 000 18z" fill={colors.coral} opacity={0.15} />
            <Path
               d="M12 21a9 9 0 100-18 9 9 0 000 18z"
               stroke={colors.coral}
               strokeWidth={3}
               strokeLinecap="round"
            />
            {/* Handcrafted Hands */}
            <Path
               d="M12 6.5v6l3.5 2"
               stroke={colors.coral}
               strokeWidth={3.5}
               strokeLinecap="round"
               strokeLinejoin="round"
            />
            {/* Glossy Pop Highlight */}
            <Path
               d="M8.5 7.5a4 4 0 013.5-2.5"
               stroke="white"
               strokeWidth={1.5}
               strokeLinecap="round"
               opacity={0.6}
            />
            {/* Little Buttons */}
            <Path d="M10 2h4" stroke={colors.coral} strokeWidth={2.5} strokeLinecap="round" />
         </Svg>
      </View>
   );
}

interface RecipeCardProps {
   recipe: Doc<"recipes">;
   onPress: () => void;
}

function RecipeCardComponent({ recipe, onPress }: RecipeCardProps) {
   const pressProgress = useSharedValue(0);
   const cuisineMeta = getCuisineCountryMeta(recipe.cuisineType);
   const cuisineLabel = recipe.cuisineType ? getCuisineDisplayName(recipe.cuisineType) : null;

   const cardMoveStyle = useAnimatedStyle(() => ({
      transform: [{ scale: 1 - pressProgress.value * PRESSED_SCALE_DELTA }],
   }));

   const handlePressIn = useCallback(() => {
      pressProgress.value = withTiming(1, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   }, [pressProgress]);

   const handlePressOut = useCallback(() => {
      pressProgress.value = withTiming(0, { duration: 120 });
   }, [pressProgress]);

   return (
      <Animated.View entering={FadeInUp.duration(260)} style={styles.cardWrapper}>
         <AnimatedPressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[styles.card, cardMoveStyle]}
         >
            <View style={styles.imageContainer}>
               {recipe.imageUrl ? (
                  <Image
                     source={{ uri: recipe.imageUrl }}
                     style={styles.image}
                     contentFit="cover"
                  />
               ) : (
                  <View style={styles.imagePlaceholder}>
                     <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
                        <Path
                           d="M12 2C6 2 2 6 2 12s4 10 10 10 10-4 10-10S18 2 12 2z"
                           stroke={colors.border}
                           strokeWidth={1.5}
                        />
                     </Svg>
                  </View>
               )}
               <SourceIcon source={recipe.source} size={14} compact style={styles.sourceIconWrapper} />
               <GlossOverlay />
            </View>

            <View style={styles.info}>
               <Text style={styles.title} numberOfLines={1}>
                  {recipe.title}
               </Text>
               <View style={styles.metaRow}>
                  <TimerIcon />
                  <Text style={styles.metaText}>{formatTime(recipe.cookTimeMinutes)}</Text>
               </View>
               {cuisineLabel ? (
                  <View style={styles.cuisineRow}>
                     <CuisineFlagIcon countryCode={cuisineMeta?.countryCode} size={16} />
                     <Text style={styles.cuisineText} numberOfLines={1}>
                        {cuisineLabel}
                     </Text>
                  </View>
               ) : null}
            </View>

            <DifficultyBars difficulty={recipe.difficulty} compact style={styles.difficultyContainer} />
         </AnimatedPressable>
      </Animated.View>
   );
}

export const RecipeCard = memo(
   RecipeCardComponent,
   (prevProps, nextProps) =>
      prevProps.recipe._id === nextProps.recipe._id &&
      prevProps.recipe.title === nextProps.recipe.title &&
      prevProps.recipe.imageUrl === nextProps.recipe.imageUrl &&
      prevProps.recipe.cookTimeMinutes === nextProps.recipe.cookTimeMinutes &&
      prevProps.recipe.cuisineType === nextProps.recipe.cuisineType &&
      prevProps.recipe.difficulty === nextProps.recipe.difficulty &&
      prevProps.recipe.source === nextProps.recipe.source,
);

const styles = StyleSheet.create({
   cardWrapper: {
      width: "100%",
      marginVertical: spacing.sm,
   },
   card: {
      flexDirection: "row",
      backgroundColor: "white",
      borderRadius: 32,
      height: 112,
      alignItems: "center",
      paddingHorizontal: 12,
      zIndex: 1,
      borderWidth: 3,
      borderColor: "#EAEAEA",
   },
   imageContainer: {
      width: 80,
      height: 80,
      borderRadius: 24,
      backgroundColor: colors.surface,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: "rgba(0,0,0,0.08)",
   },
   image: {
      width: "100%",
      height: "100%",
   },
   imagePlaceholder: {
      width: "100%",
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
   },
   sourceIconWrapper: {
      position: "absolute",
      top: 6,
      left: 6,
      width: 24,
      height: 24,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 20,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
   },
   info: {
      flex: 1,
      paddingLeft: spacing.lg,
      paddingRight: 60, // Space for difficulty bars
      justifyContent: "center",
      gap: 3,
   },
   title: {
      ...typography.bodyBold,
      color: colors.textPrimary,
      fontSize: 17,
      letterSpacing: -0.4,
   },
   metaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
   },
   metaText: {
      ...typography.label,
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "800",
      letterSpacing: -0.2,
   },
   cuisineRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 2,
   },
   cuisineText: {
      ...typography.caption,
      color: colors.textSecondary,
      fontWeight: "700",
      fontSize: 12,
      letterSpacing: -0.2,
      flex: 1,
   },
   timerIconWrapper: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: "rgba(255, 107, 53, 0.1)",
      alignItems: "center",
      justifyContent: "center",
   },
   difficultyContainer: {
      position: "absolute",
      bottom: 16,
      right: 20,
      gap: 3,
   },
});
