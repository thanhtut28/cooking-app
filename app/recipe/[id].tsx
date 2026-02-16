import { useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { memo, useCallback, useMemo } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
   SlideInDown,
   useAnimatedStyle,
   useSharedValue,
   withDelay,
   withSequence,
   withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { IngredientIcon } from "@/components/ingredient/ingredient-icon";
import { QuantityLabel } from "@/components/ingredient/quantity-label";
import { NutritionSection } from "@/components/recipe/nutrition-section";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { useRecipeDetailState } from "@/lib/hooks/use-recipe-detail-state";
import { formatSeconds, formatTime } from "@/lib/utils/format-time";
import { formatCookingMethodLabel } from "@/lib/utils/infer-cooking-method";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";

function BackGlossOverlay() {
   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         <Svg style={StyleSheet.absoluteFill} viewBox="0 0 40 40" preserveAspectRatio="none">
            <Path d="M0 0 Q 20 15 40 0 Z" fill="white" opacity={0.15} />
            <Path d="M0 0 L 40 0 L 40 2 L 0 2 Z" fill="white" opacity={0.2} />
         </Svg>
      </View>
   );
}

function ChunkyBackButton({ onPress }: { onPress: () => void }) {
   const translateY = useSharedValue(0);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = () => {
      translateY.value = withTiming(4, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   };

   const handlePressOut = () => {
      translateY.value = withTiming(0, { duration: 120 });
   };

   return (
      <Pressable
         onPress={onPress}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         style={styles.backButtonWrapper}
      >
         <View style={styles.backButtonLedge} />
         <Animated.View style={[styles.backButtonBody, animatedStyle]}>
            <BackGlossOverlay />
            <View style={styles.backButtonContent}>
               <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                     d="M15 18L9 12L15 6"
                     stroke={colors.textPrimary}
                     strokeWidth={3.5}
                     strokeLinecap="round"
                     strokeLinejoin="round"
                  />
               </Svg>
               <Text style={styles.backLabel}>Back</Text>
            </View>
         </Animated.View>
      </Pressable>
   );
}

function ChunkyActionButton({
   title,
   onPress,
   color = colors.coral,
   ledgeColor,
   textColor = "white",
   style,
   delay = 0,
}: {
   title: string;
   onPress: () => void;
   color?: string;
   ledgeColor?: string;
   textColor?: string;
   style?: any;
   delay?: number;
}) {
   const translateY = useSharedValue(0);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = () => {
      translateY.value = withTiming(4, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   };

   const handlePressOut = () => {
      translateY.value = withTiming(0, { duration: 120 });
   };

   const defaultLedge = color === colors.coral ? colors.coralDark : "#D0D0D0";

   return (
      <Pressable
         onPress={onPress}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         style={[styles.actionButtonWrapper, style]}
      >
         <View
            style={[styles.actionButtonLedge, { backgroundColor: ledgeColor || defaultLedge }]}
         />
         <Animated.View
            style={[styles.actionButtonBody, { backgroundColor: color }, animatedStyle]}
         >
            <BackGlossOverlay />
            <Text style={[styles.actionButtonText, { color: textColor }]}>{title}</Text>
         </Animated.View>
      </Pressable>
   );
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

function TimerIcon({ size = 20 }: { size?: number }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"
            fill="#FFE060"
            stroke="#DDA800"
            strokeWidth={2}
         />
         <Path d="M12 7v5l3 2" stroke="#DDA800" strokeWidth={2.5} strokeLinecap="round" />
         <Path d="M12 3V1M9 1h6" stroke="#DDA800" strokeWidth={2} strokeLinecap="round" />
      </Svg>
   );
}

function YieldIcon({ size = 20 }: { size?: number }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M4 10c0-2 2-4 8-4s8 2 8 4v2c0 4-3 6-8 6s-8-2-8-6v-2z"
            fill="#7EDD38"
            stroke="#3EA000"
            strokeWidth={2}
         />
         <Path d="M12 6V3M8 4l8 0" stroke="#3EA000" strokeWidth={2} strokeLinecap="round" />
      </Svg>
   );
}

function QuestIcon({ size = 20 }: { size?: number }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
            fill="#FF9060"
            stroke="#D84A15"
            strokeWidth={2}
         />
         <Path d="M12 7v8M9 11h6" stroke="white" strokeWidth={2.5} strokeLinecap="round" />
      </Svg>
   );
}

type RecipeDoc = Doc<"recipes">;
type RecipeIngredient = RecipeDoc["ingredients"][number];
type RecipeStep = RecipeDoc["steps"][number];

function IngredientRow({
   index,
   ingredient,
   quantityUnitLabel,
   checked,
   onToggle,
   isDark = false,
}: {
   index: number;
   ingredient: RecipeIngredient;
   quantityUnitLabel: string;
   checked: boolean;
   onToggle: (index: number) => void;
   isDark?: boolean;
}) {
   const scale = useSharedValue(1);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
   }));

   const handlePress = useCallback(() => {
      scale.value = withSequence(
         withTiming(0.95, { duration: 50 }),
         withTiming(1.05, { duration: 100 }),
         withTiming(1, { duration: 80 }),
      );
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onToggle(index);
   }, [index, onToggle, scale]);

   return (
      <Animated.View style={animatedStyle}>
         <Pressable onPress={handlePress} style={styles.ingredientRow}>
            <IngredientIcon
               iconKey={ingredient.iconKey}
               ingredientName={ingredient.normalizedName ?? ingredient.name}
               size={26}
            />
            <QuantityLabel
               quantityUnitLabel={quantityUnitLabel}
               ingredientName={ingredient.name}
               textStyle={[
                  styles.ingredientText,
                  isDark && { color: "white" },
                  checked && styles.ingredientChecked,
                  checked && isDark && { opacity: 0.6 },
               ]}
               fractionTextStyle={styles.ingredientFractionText}
            />
         </Pressable>
      </Animated.View>
   );
}

const MemoIngredientRow = memo(IngredientRow);

const RecipeStepCard = memo(function RecipeStepCard({
   index,
   isLast,
   method,
   step,
   accentColor,
}: {
   index: number;
   isLast: boolean;
   method: CookingMethod;
   step: RecipeStep;
   accentColor: string;
}) {
   return (
      <View style={styles.stepCard}>
         <View style={styles.stepNumberContainer}>
            <View style={[styles.stepNumber, { backgroundColor: accentColor }]}>
               <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            {!isLast ? <View style={[styles.stepPath, { backgroundColor: `${accentColor}40` }]} /> : null}
         </View>
         <View style={styles.stepContent}>
            <View style={styles.stepMetaRow}>
               <Text style={[styles.stepMetaText, { color: accentColor }]}>
                  {formatCookingMethodLabel(method)}
               </Text>
               {step.durationSeconds ? (
                  <View style={styles.stepTimer}>
                     <TimerIcon size={12} />
                     <Text style={styles.stepTimerText}>{formatSeconds(step.durationSeconds)}</Text>
                  </View>
               ) : null}
            </View>
            <Text style={styles.stepInstruction}>{step.instruction}</Text>
         </View>
      </View>
   );
});

function DifficultyBars({ difficulty, isDark = false }: { difficulty: string; isDark?: boolean }) {
   const activeBars = difficulty === "easy" ? 1 : difficulty === "medium" ? 2 : 3;
   const activeColor =
      difficulty === "easy" ? colors.green : difficulty === "medium" ? colors.gold : colors.coral;

   return (
      <View
         style={[
            styles.difficultyContainer,
            isDark && { backgroundColor: "rgba(0,0,0,0.15)", borderColor: "rgba(255,255,255,0.2)" },
         ]}
      >
         {[1, 2, 3].map(bar => (
            <View
               key={bar}
               style={[
                  styles.difficultyBar,
                  {
                     height: 6 + bar * 4,
                     backgroundColor:
                        bar <= activeBars
                           ? activeColor
                           : isDark
                             ? "rgba(255,255,255,0.2)"
                             : "rgba(0,0,0,0.1)",
                  },
               ]}
            />
         ))}
      </View>
   );
}

function SourceIcon({ source }: { source: string }) {
   return (
      <View
         style={[
            styles.sourceIconWrapper,
            { backgroundColor: source === "imported" ? colors.gold : colors.blue },
         ]}
      >
         <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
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

function RecipeGlossOverlay({ delay = 0, isDark = false }: { delay?: number; isDark?: boolean }) {
   const shimmerX = useSharedValue(-400);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: shimmerX.value }],
   }));

   const startShimmer = useCallback(() => {
      shimmerX.value = withDelay(delay + 400, withTiming(800, { duration: 1500 }));
   }, [delay, shimmerX]);

   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none" onLayout={startShimmer}>
         <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
            <View style={StyleSheet.absoluteFill}>
               <Svg
                  style={StyleSheet.absoluteFill}
                  viewBox="0 0 400 100"
                  preserveAspectRatio="none"
               >
                  <Path
                     d="M40 100 L100 100 L180 0 L120 0 Z"
                     fill={isDark ? "white" : "black"}
                     opacity={isDark ? 0.12 : 0.03}
                  />
                  <Path
                     d="M220 100 L260 100 L320 0 L280 0 Z"
                     fill={isDark ? "white" : "black"}
                     opacity={isDark ? 0.08 : 0.02}
                  />
               </Svg>
            </View>
         </Animated.View>
         <Svg style={StyleSheet.absoluteFill} viewBox="0 0 400 100" preserveAspectRatio="none">
            <Path d="M0 0 Q 200 40 400 0 Z" fill="white" opacity={0.08} />
            <Path d="M0 0 L 400 0 L 400 2 L 0 2 Z" fill="white" opacity={0.12} />
         </Svg>
      </View>
   );
}

function ToyCard({
   children,
   accentColor = colors.border,
   style,
   delay = 0,
   variant = "neutral",
}: {
   children: React.ReactNode;
   accentColor?: string;
   style?: any;
   delay?: number;
   variant?: "neutral" | "filled";
}) {
   const isFilled = variant === "filled";

   return (
      <Animated.View
         entering={SlideInDown.duration(600).delay(delay)}
         style={[styles.toyCardWrapper, style]}
      >
         <View style={[styles.toyCardLedge, { backgroundColor: accentColor }]} />
         <View
            style={[
               styles.toyCardBody,
               isFilled && { backgroundColor: accentColor, borderColor: accentColor },
            ]}
         >
            <RecipeGlossOverlay delay={delay} isDark={isFilled} />
            <View style={styles.toyCardInner}>{children}</View>
         </View>
      </Animated.View>
   );
}

function StatWell({
   icon,
   label,
   value,
   color,
   isDark = false,
}: {
   icon: React.ReactNode;
   label: string;
   value: string;
   color: string;
   isDark?: boolean;
}) {
   return (
      <View style={styles.statWell}>
         <View
            style={[
               styles.statWellIcon,
               { backgroundColor: isDark ? "rgba(255,255,255,0.2)" : color + "15" },
            ]}
         >
            {icon}
         </View>
         <View style={styles.statWellTextContent}>
            <Text style={[styles.statWellLabel, isDark && { color: "rgba(255,255,255,0.7)" }]}>
               {label}
            </Text>
            <Text style={[styles.statWellValue, isDark && { color: "white" }]}>{value}</Text>
         </View>
      </View>
   );
}

function ServingsStepperButton({
   label,
   onPress,
   disabled,
}: {
   label: string;
   onPress: () => void;
   disabled: boolean;
}) {
   return (
      <Pressable
         onPress={onPress}
         disabled={disabled}
         style={[styles.servingsStepperButton, disabled && styles.servingsStepperButtonDisabled]}
      >
         <Text
            style={[
               styles.servingsStepperButtonText,
               disabled && styles.servingsStepperButtonTextDisabled,
            ]}
         >
            {label}
         </Text>
      </Pressable>
   );
}

function getDifficultyColors(difficulty: string) {
   switch (difficulty) {
      case "easy":
         return { color: colors.green, dark: colors.greenDark };
      case "medium":
         return { color: colors.gold, dark: colors.goldDark };
      case "hard":
      default:
         return { color: colors.coral, dark: colors.coralDark };
   }
}

function ImagePlaceholder() {
   return (
      <View style={styles.imagePlaceholder}>
         <Svg width={48} height={48} viewBox="0 0 24 24" fill="none">
            <Path
               d="M12 2C6 2 2 6 2 12s4 10 10 10 10-4 10-10S18 2 12 2z"
               stroke={colors.coral}
               strokeWidth={1.5}
               strokeOpacity={0.4}
            />
            <Path
               d="M8 11V8M16 11V8M9 16s1.5 2 3 2 3-2 3-2"
               stroke={colors.coral}
               strokeWidth={1.5}
               strokeLinecap="round"
               strokeOpacity={0.4}
            />
         </Svg>
      </View>
   );
}

function getSourceHost(sourceUrl: string | undefined): string | null {
   if (!sourceUrl) {
      return null;
   }

   try {
      return new URL(sourceUrl).hostname.replace("www.", "");
   } catch {
      return null;
   }
}

export default function RecipeDetailScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const { id } = useLocalSearchParams<{ id: string }>();
   const recipeId = typeof id === "string" ? (id as Id<"recipes">) : null;

   const recipe = useQuery(api.recipes.getRecipe.getRecipe, recipeId ? { recipeId } : "skip");
   const {
      checkedIngredients,
      decrementServings,
      displayServings,
      hasPendingServingChanges,
      incrementServings,
      inferredMethods,
      isNutritionLoading,
      isSavingServings,
      nutritionError,
      scaledIngredientQuantityLabels,
      servingsError,
      savePreferredServings,
      toggleIngredient,
   } = useRecipeDetailState(recipe);

   const handleBack = useCallback(() => {
      router.back();
   }, [router]);
   const sourceHost = useMemo(() => (recipe ? getSourceHost(recipe.sourceUrl) : null), [recipe]);
   const xpEstimate = useMemo(
      () => (recipe ? Math.round(recipe.cookTimeMinutes * 3 + recipe.steps.length * 5) : 0),
      [recipe],
   );
   const diffColors = useMemo(
      () => getDifficultyColors(recipe?.difficulty ?? "hard"),
      [recipe?.difficulty],
   );
   const scrollContentContainerStyle = useMemo(
      () => ({ paddingBottom: 120 + insets.bottom }),
      [insets.bottom],
   );
   const handleSaveServings = useCallback(() => {
      void savePreferredServings();
   }, [savePreferredServings]);
   const handleAddToGrocery = useCallback(() => {
      // Phase 2: grocery integration
   }, []);
   const handleStartCooking = useCallback(() => {
      if (!recipe) {
         return;
      }
      router.push({
         pathname: "/cook/[id]",
         params: { id: recipe._id },
      });
   }, [recipe, router]);

   if (!recipeId) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
            <Text style={styles.errorText}>Invalid recipe id</Text>
            <Button
               title="Go Back"
               onPress={handleBack}
               variant="secondary"
               color={colors.coral}
            />
         </View>
      );
   }

   if (recipe === undefined) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
            <LoadingSpinner messages={["Loading recipe..."]} />
         </View>
      );
   }

   if (recipe === null) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
            <Text style={styles.errorText}>Recipe not found</Text>
            <Button
               title="Go Back"
               onPress={handleBack}
               variant="secondary"
               color={colors.coral}
            />
         </View>
      );
   }

   return (
      <View style={styles.container}>
         <View style={styles.fixedBannerContainer}>
            {recipe.imageUrl ? (
               <Image
                  source={{ uri: recipe.imageUrl }}
                  style={styles.heroImage}
                  contentFit="cover"
               />
            ) : (
               <ImagePlaceholder />
            )}
         </View>

         <ChunkyBackButton onPress={handleBack} />

         <ScrollView
            style={styles.flex}
            contentContainerStyle={scrollContentContainerStyle}
            showsVerticalScrollIndicator={false}
         >
            <View style={styles.bannerSpacer} />

            <View style={styles.toyBoxContent}>
               <View style={styles.expansionHeader}>
                  <View style={styles.expansionPill} />
               </View>

               <Animated.View
                  entering={SlideInDown.duration(600).delay(50)}
                  style={styles.flatHeader}
               >
                  <RecipeGlossOverlay delay={50} />
                  <View style={styles.titleRow}>
                     <Text style={styles.flatTitle}>{recipe.title}</Text>
                     <SourceIcon source={recipe.source} />
                  </View>
                  <View style={styles.metadataRow}>
                     <DifficultyBars difficulty={recipe.difficulty} />
                     {sourceHost && <Text style={styles.sourceHost}>From {sourceHost}</Text>}
                  </View>
               </Animated.View>

               <ToyCard accentColor="#EAEAEA" delay={100}>
                  <View style={styles.statsGrid}>
                     <StatWell
                        icon={<TimerIcon size={24} />}
                        label="TIME"
                        value={formatTime(recipe.cookTimeMinutes)}
                        color={diffColors.color}
                     />
                     <StatWell
                        icon={<YieldIcon size={24} />}
                        label="YIELD"
                        value={`${displayServings} serving${displayServings === 1 ? "" : "s"}`}
                        color={diffColors.color}
                     />
                     <StatWell
                        icon={<QuestIcon size={24} />}
                        label="QUEST XP"
                        value={`${xpEstimate} XP`}
                        color={colors.gold}
                     />
                  </View>

                  <View style={styles.servingsControl}>
                     <View style={styles.servingsControlHeader}>
                        <Text style={styles.servingsControlTitle}>Adjust Servings</Text>
                        <Text style={styles.servingsControlBaseText}>
                           Base recipe: {recipe.servings}
                        </Text>
                     </View>

                     <View style={styles.servingsStepperRow}>
                        <ServingsStepperButton
                           label="−"
                           onPress={decrementServings}
                           disabled={isSavingServings || displayServings <= 1}
                        />
                        <View style={styles.servingsValuePill}>
                           <Text style={styles.servingsValueText}>{displayServings}</Text>
                        </View>
                        <ServingsStepperButton
                           label="+"
                           onPress={incrementServings}
                           disabled={isSavingServings || displayServings >= 20}
                        />
                     </View>

                     {hasPendingServingChanges ? (
                        <Pressable
                           onPress={handleSaveServings}
                           disabled={isSavingServings}
                           style={[
                              styles.saveServingsButton,
                              isSavingServings && styles.saveServingsButtonDisabled,
                           ]}
                        >
                           <Text style={styles.saveServingsButtonText}>
                              {isSavingServings ? "Saving..." : "Save Servings"}
                           </Text>
                        </Pressable>
                     ) : (
                        <Text style={styles.servingsSavedText}>Saved for this recipe.</Text>
                     )}

                     {servingsError ? (
                        <Text style={styles.servingsErrorText}>{servingsError}</Text>
                     ) : null}
                  </View>
               </ToyCard>

               <ToyCard accentColor={diffColors.dark} delay={180} variant="neutral">
                  <View style={styles.sectionHeader}>
                     <Text style={styles.sectionTitle}>Inventory</Text>
                     <GemBadge
                        count={recipe.ingredients.length}
                        color={diffColors.color}
                        colorDark={diffColors.dark}
                     />
                  </View>
                  <View style={styles.inventoryList}>
                     {recipe.ingredients.map((ingredient, index) => (
                        <MemoIngredientRow
                           key={index}
                           index={index}
                           ingredient={ingredient}
                           quantityUnitLabel={scaledIngredientQuantityLabels[index] ?? ""}
                           checked={checkedIngredients.has(index)}
                           onToggle={toggleIngredient}
                           isDark={false}
                        />
                     ))}
                  </View>
               </ToyCard>

               <ToyCard accentColor={diffColors.dark} delay={230}>
                  <View style={styles.sectionHeader}>
                     <Text style={styles.sectionTitle}>Quest Log</Text>
                     <GemBadge
                        count={recipe.steps.length}
                        color={diffColors.color}
                        colorDark={diffColors.dark}
                     />
                  </View>
                  <View style={styles.questList}>
                     {recipe.steps.map((step, index) => {
                        const stepMethod = inferredMethods[index] ?? "generic";

                        return (
                           <RecipeStepCard
                              key={index}
                              index={index}
                              isLast={index === recipe.steps.length - 1}
                              method={stepMethod}
                              step={step}
                              accentColor={diffColors.color}
                           />
                        );
                     })}
                  </View>
               </ToyCard>

               <ToyCard accentColor={diffColors.dark} delay={280}>
                  <NutritionSection
                     nutrition={recipe.nutrition}
                     servings={displayServings}
                     loading={isNutritionLoading && !recipe.nutrition}
                     errorMessage={nutritionError ?? servingsError}
                  />
               </ToyCard>
            </View>
         </ScrollView>

         <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.md }]}>
            <ChunkyActionButton
               title="Add to Grocery"
               onPress={handleAddToGrocery}
               color="#F0F0F0"
               textColor={colors.textPrimary}
               style={styles.actionButtonFlex}
            />
            <ChunkyActionButton
               title="Start Cooking"
               onPress={handleStartCooking}
               color={colors.coral}
               style={styles.actionButtonFlex}
            />
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   flex: {
      flex: 1,
   },
   container: {
      flex: 1,
      backgroundColor: colors.background,
   },
   loadingContainer: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.lg,
   },
   heroImage: {
      width: "100%",
      height: 300,
   },
   fixedBannerContainer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 300,
   },
   bannerSpacer: {
      height: 260,
   },
   imagePlaceholder: {
      width: "100%",
      height: 300,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
   },
   backButtonWrapper: {
      position: "absolute",
      top: spacing.xl + 20,
      left: spacing.lg,
      width: 90,
      height: 44,
      zIndex: 1000,
   },
   backButtonLedge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 38,
      borderRadius: 18,
      backgroundColor: "#D0D0D0",
   },
   backButtonBody: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 38,
      borderRadius: 18,
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1.5,
      borderColor: "rgba(0, 0, 0, 0.05)",
      overflow: "hidden",
   },
   backButtonContent: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
      paddingRight: 6,
   },
   backLabel: {
      ...typography.label,
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
      letterSpacing: -0.2,
   },
   toyBoxContent: {
      paddingHorizontal: spacing.lg,
      gap: spacing.lg,
      marginTop: -spacing.xl * 1.5,
      backgroundColor: "white",
      borderTopLeftRadius: 40,
      borderTopRightRadius: 40,
      paddingTop: spacing.md,
   },
   expansionHeader: {
      width: "100%",
      alignItems: "center",
      paddingVertical: spacing.xs,
   },
   expansionPill: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: "#E0E0E0",
   },
   flatHeader: {
      gap: spacing.sm,
      marginBottom: spacing.xs,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.sm,
      overflow: "hidden",
      borderRadius: 16,
   },
   flatTitle: {
      ...typography.h2,
      color: colors.textPrimary,
      flex: 1,
      fontSize: 28,
      lineHeight: 34,
      fontWeight: "800",
      letterSpacing: -0.5,
   },
   toyCardWrapper: {
      width: "100%",
      paddingBottom: 8,
   },
   toyCardLedge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      top: 10,
      borderRadius: 32,
      opacity: 0.8,
   },
   toyCardBody: {
      backgroundColor: "white",
      borderRadius: 32,
      borderWidth: 3,
      borderColor: "#EAEAEA",
      overflow: "hidden",
   },
   toyCardInner: {
      padding: spacing.xl,
   },
   headerContent: {
      gap: spacing.sm,
   },
   actionButtonWrapper: {
      height: 52,
   },
   actionButtonFlex: {
      flex: 1,
   },
   actionButtonLedge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 48,
      borderRadius: 16,
   },
   actionButtonBody: {
      flex: 1,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: "rgba(255,255,255,0.2)",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
      overflow: "hidden",
   },
   actionButtonText: {
      ...typography.label,
      fontWeight: "800",
      fontSize: 15,
      letterSpacing: 0.5,
   },
   title: {
      ...typography.h2,
      color: colors.textPrimary,
      flex: 1,
      fontSize: 27,
      lineHeight: 32,
      letterSpacing: -0.5,
   },
   sourceIconFilled: {
      backgroundColor: "rgba(255,255,255,0.9)",
      borderRadius: 12,
      padding: 2,
   },
   titleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: spacing.md,
   },
   metadataRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
   },
   sourceHost: {
      ...typography.caption,
      color: colors.textSecondary,
      fontWeight: "600",
   },
   statsGrid: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: spacing.sm,
   },
   servingsControl: {
      marginTop: spacing.lg,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: "#E8ECF2",
      backgroundColor: "#FAFCFF",
      padding: spacing.md,
      gap: spacing.sm,
   },
   servingsControlHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: spacing.md,
   },
   servingsControlTitle: {
      ...typography.bodyBold,
      color: colors.textPrimary,
      fontSize: 14,
   },
   servingsControlBaseText: {
      ...typography.caption,
      color: colors.textSecondary,
      fontWeight: "600",
      fontSize: 12,
   },
   servingsStepperRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.md,
   },
   servingsStepperButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: "#DCE4EF",
      backgroundColor: "white",
      alignItems: "center",
      justifyContent: "center",
   },
   servingsStepperButtonDisabled: {
      backgroundColor: "#F4F6FA",
      borderColor: "#E5EAF2",
   },
   servingsStepperButtonText: {
      ...typography.h3,
      color: colors.textPrimary,
      fontSize: 24,
      lineHeight: 24,
      fontWeight: "700",
   },
   servingsStepperButtonTextDisabled: {
      color: "#B0B8C5",
   },
   servingsValuePill: {
      minWidth: 74,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: "#DCE4EF",
      backgroundColor: "white",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
   },
   servingsValueText: {
      ...typography.h3,
      color: colors.textPrimary,
      fontSize: 22,
      lineHeight: 24,
      fontWeight: "800",
   },
   saveServingsButton: {
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: spacing.sm,
   },
   saveServingsButtonDisabled: {
      opacity: 0.7,
   },
   saveServingsButtonText: {
      ...typography.bodyBold,
      color: colors.textInverse,
      fontSize: 14,
      letterSpacing: 0.2,
   },
   servingsSavedText: {
      ...typography.caption,
      color: colors.success,
      fontWeight: "700",
      textAlign: "center",
   },
   servingsErrorText: {
      ...typography.caption,
      color: colors.error,
      textAlign: "center",
   },
   statWell: {
      flex: 1,
      alignItems: "center",
      gap: 8,
   },
   statWellTextContent: {
      alignItems: "center",
      gap: 2,
   },
   statWellIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
   },
   statWellLabel: {
      fontSize: 10,
      fontWeight: "800",
      color: colors.textSecondary,
      textAlign: "center",
      letterSpacing: 0.5,
   },
   statWellValue: {
      ...typography.label,
      color: colors.textPrimary,
      textAlign: "center",
      fontWeight: "700",
   },
   sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: spacing.md,
   },
   sectionTitle: {
      ...typography.h3,
      color: colors.textPrimary,
   },
   inventoryList: {
      gap: 4,
   },
   questList: {
      gap: spacing.md,
   },
   ingredientRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: spacing.sm,
      paddingVertical: spacing.sm,
   },
   ingredientText: {
      ...typography.body,
      color: colors.textPrimary,
      flex: 1,
   },
   ingredientFractionText: {
      fontSize: 12,
      lineHeight: 18,
   },
   ingredientChecked: {
      textDecorationLine: "line-through",
      opacity: 0.5,
   },
   stepCard: {
      flexDirection: "row",
      gap: spacing.md,
      marginBottom: spacing.sm,
   },
   stepNumberContainer: {
      alignItems: "center",
      gap: 4,
   },
   stepNumber: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.3)",
   },
   stepPath: {
      width: 3,
      flex: 1,
      borderRadius: 1.5,
      minHeight: 20,
   },
   stepNumberText: {
      ...typography.label,
      color: colors.textInverse,
      fontWeight: "800",
   },
   stepContent: {
      flex: 1,
      gap: 4,
   },
   stepMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
   },
   stepMetaText: {
      ...typography.label,
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: 0.4,
   },
   stepInstruction: {
      ...typography.body,
      fontSize: 15,
      lineHeight: 20,
      color: colors.textPrimary,
   },
   stepTimer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
   },
   stepTimerText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
   },
   gemContainer: {
      width: 44,
      height: 44,
      justifyContent: "center",
      alignItems: "center",
      marginTop: -spacing.xs,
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
   bottomBar: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: "white",
      paddingTop: spacing.md,
      paddingHorizontal: spacing.lg,
      borderTopWidth: 1.2,
      borderTopColor: "#EEEEEE",
      flexDirection: "row",
      gap: spacing.md,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.03,
      shadowRadius: 10,
   },
   groceryLink: {
      paddingVertical: spacing.xs,
   },
   groceryLinkText: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.blue,
   },
   errorText: {
      ...typography.body,
      color: colors.textSecondary,
   },
   difficultyContainer: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 4,
      backgroundColor: "#F8F8F8",
      padding: 8,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#EAEAEA",
   },
   difficultyBar: {
      width: 6,
      borderRadius: 2,
   },
   sourceIconWrapper: {
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
   },
});
