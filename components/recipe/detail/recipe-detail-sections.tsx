import * as Haptics from "expo-haptics";
import { Fragment, memo, useCallback, useEffect, type ReactNode } from "react";
import {
   Platform,
   Pressable,
   ScrollView,
   StyleSheet,
   Text,
   View,
   type StyleProp,
   type ViewStyle,
} from "react-native";
import Animated, {
   useAnimatedStyle,
   useSharedValue,
   withRepeat,
   withSequence,
   withTiming,
   type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

import { CollectionIcon } from "@/components/cookbook/cookbook-icons";
import { IngredientIcon } from "@/components/ingredient/ingredient-icon";
import { QuantityLabel } from "@/components/ingredient/quantity-label";
import { MascotNudgeHost } from "@/components/mascot/mascot-nudge-host";
import {
   ChunkyButton,
   DifficultyBars,
   GemBadge,
   GlossOverlay,
   SourceIcon,
} from "@/components/ui/chunky";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { MascotNudge } from "@/lib/mascot/types";
import { formatSeconds, formatTime } from "@/lib/utils/format-time";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";
import { formatCookingMethodLabel } from "@/lib/utils/infer-cooking-method";

type RecipeDoc = Doc<"recipes">;
type RecipeIngredient = RecipeDoc["ingredients"][number];
type RecipeStep = RecipeDoc["steps"][number];
type CookbookSummary = { _id: Id<"cookbooks">; name: string };

function TimerIcon({ size = 20, color = "white" }: { size?: number; color?: string }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Circle
            cx="12"
            cy="12"
            r="9"
            fill={color === "white" ? "rgba(255,255,255,0.2)" : "transparent"}
            stroke={color}
            strokeWidth={2}
         />
         <Path
            d="M12 7v5l3 2"
            stroke={color}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
         <Path d="M12 3V1M9 1h6" stroke={color} strokeWidth={2} strokeLinecap="round" />
      </Svg>
   );
}

function YieldIcon({ size = 20, color = "white" }: { size?: number; color?: string }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M4 10c0-2 2-4 8-4s8 2 8 4v2c0 4-3 6-8 6s-8-2-8-6v-2z"
            fill={color === "white" ? "rgba(255,255,255,0.2)" : "transparent"}
            stroke={color}
            strokeWidth={2}
         />
         <Path d="M12 6V3M8 4l8 0" stroke={color} strokeWidth={2} strokeLinecap="round" />
      </Svg>
   );
}

function QuestIcon({ size = 20, color = "white" }: { size?: number; color?: string }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
            fill={color === "white" ? "rgba(255,255,255,0.2)" : "transparent"}
            stroke={color}
            strokeWidth={2}
         />
         <Path
            d="M12 7v8M9 11h6"
            stroke={color === "white" ? "white" : color}
            strokeWidth={2.5}
            strokeLinecap="round"
         />
      </Svg>
   );
}

function BookmarkIcon({ active, size = 22 }: { active: boolean; size?: number }) {
   const bookFill = active ? "#FFD765" : "#D8DEE8";
   const bookStroke = active ? "#E39B1E" : "#9DA8BA";
   const ribbonFill = active ? "#FF8A4C" : "#A8B3C5";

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

function GamifiedBookmarkButton({ active, onPress }: { active: boolean; onPress: () => void }) {
   const translateY = useSharedValue(0);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = useCallback(() => {
      translateY.value = withTiming(4, { duration: 70 });
      if (Platform.OS === "ios") {
         void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
   }, [translateY]);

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
         style={styles.headerBookmarkButton}
      >
         <View
            style={[
               styles.headerBookmarkButtonLedge,
               active && styles.headerBookmarkButtonLedgeActive,
            ]}
         />
         <Animated.View
            style={[
               styles.headerBookmarkButtonBody,
               active && styles.headerBookmarkButtonBodyActive,
               animatedStyle,
            ]}
         >
            <BookmarkIcon active={active} />
         </Animated.View>
      </Pressable>
   );
}

function AnimatedShimmer({ translateX }: { translateX: SharedValue<number> }) {
   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: translateX.value }],
   }));

   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         <Animated.View style={[styles.shimmerContainer, animatedStyle]}>
            <Svg width={150} height={300} viewBox="0 0 150 300" preserveAspectRatio="none">
               <Path d="M0 300 L50 300 L150 0 L100 0 Z" fill="white" opacity={0.15} />
               <Path d="M60 300 L80 300 L180 0 L160 0 Z" fill="white" opacity={0.1} />
            </Svg>
         </Animated.View>
      </View>
   );
}

function FeatureHighlightCard({ children }: { children: ReactNode }) {
   const translateX = useSharedValue(-200);

   useEffect(() => {
      translateX.value = withRepeat(
         withSequence(
            withTiming(600, { duration: 2000 }),
            withTiming(-200, { duration: 0 }),
            withTiming(-200, { duration: 4000 }),
         ),
         -1,
         false,
      );
   }, [translateX]);

   return (
      <View style={styles.featureHighlightWrapper}>
         <View style={styles.featureHighlightLedge}>
            <AnimatedShimmer translateX={translateX} />
         </View>
         <View style={styles.featureHighlightBody}>
            <AnimatedShimmer translateX={translateX} />
            {children}
         </View>
      </View>
   );
}

function InventoryCard({ children }: { children: ReactNode }) {
   const translateX = useSharedValue(-200);

   useEffect(() => {
      translateX.value = withRepeat(
         withSequence(
            withTiming(600, { duration: 2500 }),
            withTiming(-200, { duration: 0 }),
            withTiming(-200, { duration: 5000 }),
         ),
         -1,
         false,
      );
   }, [translateX]);

   return (
      <View style={styles.inventoryCardWrapper}>
         <View style={styles.inventoryCardLedge}>
            <AnimatedShimmer translateX={translateX} />
         </View>
         <View style={styles.inventoryCardBody}>
            <AnimatedShimmer translateX={translateX} />
            <ScrollView
               style={styles.inventoryScrollView}
               contentContainerStyle={styles.inventoryScrollContent}
               showsVerticalScrollIndicator={false}
               nestedScrollEnabled={true}
            >
               {children}
            </ScrollView>
         </View>
      </View>
   );
}

function MethodSkillBadge({
   theme,
   method,
}: {
   theme: { body: string; ledge: string };
   method: CookingMethod;
}) {
   return (
      <View style={[styles.methodSkillBadge, { backgroundColor: theme.body }]}>
         <View style={[styles.methodSkillBadgeLedge, { backgroundColor: theme.ledge }]} />
         <View style={styles.methodSkillBadgeBody}>
            <Text style={styles.methodSkillBadgeText}>{formatCookingMethodLabel(method)}</Text>
         </View>
      </View>
   );
}

function StepStageCard({
   children,
   ledgeColor,
}: {
   children: ReactNode;
   ledgeColor: string;
}) {
   const translateX = useSharedValue(-150);

   useEffect(() => {
      translateX.value = withRepeat(
         withSequence(
            withTiming(400, { duration: 1500 }),
            withTiming(-150, { duration: 0 }),
            withTiming(-150, { duration: 4000 }),
         ),
         -1,
         false,
      );
   }, [translateX]);

   return (
      <View style={styles.stepStageWrapper}>
         <View style={[styles.stepStageLedge, { backgroundColor: ledgeColor }]} />
         <View style={styles.stepStageBody}>
            <AnimatedShimmer translateX={translateX} />
            {children}
         </View>
      </View>
   );
}

function StepNumberBadge({
   index,
   theme,
}: {
   index: number;
   theme: { body: string; ledge: string };
}) {
   const translateX = useSharedValue(-50);

   useEffect(() => {
      translateX.value = withRepeat(
         withSequence(
            withTiming(100, { duration: 1500 }),
            withTiming(-50, { duration: 0 }),
            withTiming(-50, { duration: 3000 }),
         ),
         -1,
         false,
      );
   }, [translateX]);

   return (
      <View style={styles.stepNumberWrapper}>
         <View style={[styles.stepNumberLedge, { backgroundColor: theme.ledge }]} />
         <View style={[styles.stepNumberBody, { backgroundColor: theme.body }]}>
            <AnimatedShimmer translateX={translateX} />
            <GlossOverlay variant="button" />
            <Text style={styles.stepNumberText}>{index + 1}</Text>
         </View>
      </View>
   );
}

const RecipeStepPathItem = memo(function RecipeStepPathItem({
   index,
   isLast,
   method,
   step,
}: {
   index: number;
   isLast: boolean;
   method: CookingMethod;
   step: RecipeStep;
}) {
   const theme = getCookingMethodTheme(method);

   return (
      <View style={styles.stepPathItem}>
         <View style={styles.stepPathLeft}>
            <StepNumberBadge index={index} theme={theme} />
            {!isLast && <View style={[styles.stepPathLine, { backgroundColor: `${theme.body}40` }]} />}
         </View>
         <View style={styles.stepPathRight}>
            <StepStageCard ledgeColor={theme.ledge}>
               <View style={styles.stepPathHeader}>
                  <MethodSkillBadge method={method} theme={theme} />
                  {step.durationSeconds ? (
                     <View style={styles.stepPathTimer}>
                        <TimerIcon size={14} color={colors.textSecondary} />
                        <Text style={styles.stepPathTimerText}>{formatSeconds(step.durationSeconds)}</Text>
                     </View>
                  ) : null}
               </View>
               <Text style={styles.stepPathInstruction}>{step.instruction}</Text>
            </StepStageCard>
         </View>
      </View>
   );
});

function StatBadge({
   icon,
   label,
   value,
   color,
   ledgeColor,
}: {
   icon: ReactNode;
   label: string;
   value: string;
   color: string;
   ledgeColor: string;
}) {
   return (
      <View style={styles.statBadgeContainer}>
         <View style={styles.statIconWrapper}>
            <View style={[styles.statBadgeLedge, { backgroundColor: ledgeColor }]} />
            <View style={[styles.statBadgeBody, { backgroundColor: color }]}>
               <GlossOverlay variant="button" />
               <View style={styles.statBadgeIcon}>{icon}</View>
            </View>
         </View>
         <View style={styles.statBadgeTextContent}>
            <Text style={styles.statBadgeLabel}>{label}</Text>
            <Text style={styles.statBadgeValue}>{value}</Text>
         </View>
      </View>
   );
}

function CookbookBadge({ name }: { name: string }) {
   return (
      <View style={styles.cookbookBadgeContainer}>
         <View style={styles.cookbookBadgeLedge} />
         <View style={styles.cookbookBadgeBody}>
            <GlossOverlay variant="button" />
            <CollectionIcon size={13} color="white" />
            <Text style={styles.cookbookBadgeText} numberOfLines={1}>
               {name}
            </Text>
         </View>
      </View>
   );
}

function ChunkyActionButton({
   title,
   onPress,
   color = colors.coral,
   ledgeColor,
   textColor = "white",
   style,
}: {
   title: string;
   onPress: () => void;
   color?: string;
   ledgeColor?: string;
   textColor?: string;
   style?: StyleProp<ViewStyle>;
}) {
   return (
      <ChunkyButton
         title={title}
         onPress={onPress}
         color={color}
         ledgeColor={ledgeColor}
         textColor={textColor}
         style={style}
         hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
      />
   );
}

function ChunkyStepperButton({
   label,
   onPress,
   disabled,
}: {
   label: string;
   onPress: () => void;
   disabled: boolean;
}) {
   return (
      <ChunkyButton
         title={label}
         onPress={onPress}
         disabled={disabled}
         color={colors.border}
         ledgeColor="#D0D0D0"
         style={styles.stepperButtonWrapper}
         height={54}
         depth={4}
         radius={16}
         hapticStyle={Haptics.ImpactFeedbackStyle.Light}
         textStyle={styles.stepperButtonText}
      />
   );
}

function IngredientRow({
   index,
   ingredient,
   quantityUnitLabel,
   checked,
   onToggle,
   isDark,
}: {
   index: number;
   ingredient: RecipeIngredient;
   quantityUnitLabel: string;
   checked: boolean;
   onToggle: (index: number) => void;
   isDark: boolean;
}) {
   const scale = useSharedValue(1);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
   }));

   const handlePress = useCallback(() => {
      scale.value = withSequence(
         withTiming(0.96, { duration: 80 }),
         withTiming(1, { duration: 80 }),
      );
      if (Platform.OS === "ios") {
         void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onToggle(index);
   }, [index, onToggle, scale]);

   return (
      <Animated.View style={animatedStyle}>
         <Pressable onPress={handlePress} style={styles.ingredientRow}>
            <View style={styles.ingredientIconBox}>
               <IngredientIcon
                  iconKey={ingredient.iconKey}
                  ingredientName={ingredient.normalizedName ?? ingredient.name}
                  size={32}
               />
            </View>
            <View style={styles.ingredientTextContainer}>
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
            </View>
            <View style={[styles.customCheckbox, checked && styles.customCheckboxChecked]}>
               {checked && (
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                     <Path
                        d="M20 6L9 17L4 12"
                        stroke="white"
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                     />
                  </Svg>
               )}
            </View>
         </Pressable>
      </Animated.View>
   );
}

const MemoIngredientRow = memo(IngredientRow);

export function ImagePlaceholder() {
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

export function RecipeDetailHeaderCard({
   difficulty,
   hasAssignedCookbooks,
   onBookmarkPress,
   source,
   sourceHost,
   title,
}: {
   difficulty: RecipeDoc["difficulty"];
   hasAssignedCookbooks: boolean;
   onBookmarkPress: () => void;
   source: RecipeDoc["source"];
   sourceHost: string | null;
   title: string;
}) {
   return (
      <View style={styles.flatHeader}>
         <GlossOverlay variant="header" />
         <View style={styles.titleRow}>
            <Text style={styles.flatTitle}>{title}</Text>
            <SourceIcon source={source} />
         </View>
         <View style={styles.metadataRow}>
            <DifficultyBars difficulty={difficulty} />
            {sourceHost ? <Text style={styles.sourceHost}>From {sourceHost}</Text> : null}
         </View>
         <View style={styles.headerCookbookRow}>
            <GamifiedBookmarkButton active={hasAssignedCookbooks} onPress={onBookmarkPress} />
         </View>
      </View>
   );
}

export function RecipeDetailFeatureSection({
   cookTimeMinutes,
   displayServings,
   heroNudge,
   isMascotNudgesEnabled,
   onHeroNudgePress,
   xpEstimate,
}: {
   cookTimeMinutes: number;
   displayServings: number;
   heroNudge: MascotNudge | null;
   isMascotNudgesEnabled: boolean;
   onHeroNudgePress: () => void;
   xpEstimate: number;
}) {
   return (
      <FeatureHighlightCard>
         {heroNudge ? (
            <MascotNudgeHost
               nudge={heroNudge}
               enabled={isMascotNudgesEnabled}
               onPress={isMascotNudgesEnabled ? onHeroNudgePress : undefined}
               reserveHeight={86}
            />
         ) : null}
         <View style={styles.statsSection}>
            <StatBadge
               icon={<TimerIcon size={24} />}
               label="TIME"
               value={formatTime(cookTimeMinutes)}
               color="#FFD93D"
               ledgeColor="#C49B00"
            />
            <StatBadge
               icon={<YieldIcon size={24} />}
               label="YIELD"
               value={`${displayServings} serv`}
               color="#6BCB77"
               ledgeColor="#3D8B4D"
            />
            <StatBadge
               icon={<QuestIcon size={24} />}
               label="XP"
               value={`${xpEstimate} XP`}
               color="#FF6B6B"
               ledgeColor="#C0392B"
            />
         </View>
      </FeatureHighlightCard>
   );
}

export function RecipeDetailCookbookShelf({ cookbooks }: { cookbooks: CookbookSummary[] }) {
   return (
      <>
         <View style={styles.trophyShelfHeader}>
            <View style={styles.trophyShelfTitleRow}>
               <CollectionIcon size={16} color="#CE82FF" />
               <Text style={styles.trophyShelfTitle}>Cookbooks</Text>
            </View>
         </View>
         <View style={styles.trophyShelfStrip}>
            <ScrollView
               horizontal
               showsHorizontalScrollIndicator={false}
               contentContainerStyle={styles.trophyShelfScroll}
            >
               {cookbooks.map(cookbook => (
                  <CookbookBadge key={cookbook._id} name={cookbook.name} />
               ))}
            </ScrollView>
         </View>
      </>
   );
}

export function RecipeDetailPortionControl({
   decrementDisabled,
   displayServings,
   hasPendingServingChanges,
   incrementDisabled,
   isSavingServings,
   onDecrement,
   onIncrement,
   onSave,
   servingsError,
}: {
   decrementDisabled: boolean;
   displayServings: number;
   hasPendingServingChanges: boolean;
   incrementDisabled: boolean;
   isSavingServings: boolean;
   onDecrement: () => void;
   onIncrement: () => void;
   onSave: () => void;
   servingsError: string | null | undefined;
}) {
   return (
      <>
         <View style={styles.portionHeader}>
            <View style={styles.portionTitleRow}>
               <YieldIcon size={16} color="#6BCB77" />
               <Text style={styles.portionTitle}>Portion Control</Text>
            </View>
         </View>

         <View style={styles.portionDialRow}>
            <ChunkyStepperButton label="−" onPress={onDecrement} disabled={decrementDisabled} />
            <View style={styles.portionSlateContainer}>
               <View style={styles.portionSlateLedge} />
               <View style={styles.portionSlateBody}>
                  <GlossOverlay variant="button" />
                  <Text style={styles.portionSlateNumber}>{displayServings}</Text>
                  <Text style={styles.portionSlateLabel}>servings</Text>
               </View>
            </View>
            <ChunkyStepperButton label="+" onPress={onIncrement} disabled={incrementDisabled} />
         </View>

         {hasPendingServingChanges ? (
            <ChunkyActionButton
               title={isSavingServings ? "Saving..." : "Save Servings"}
               onPress={onSave}
               color={colors.primary}
               ledgeColor={colors.primaryDark}
               style={{ marginTop: spacing.md }}
            />
         ) : null}
         {servingsError ? <Text style={styles.servingsErrorText}>{servingsError}</Text> : null}
      </>
   );
}

export function RecipeDetailIngredientsSection({
   checkedIngredients,
   ingredients,
   onToggleIngredient,
   scaledIngredientQuantityLabels,
}: {
   checkedIngredients: ReadonlySet<number>;
   ingredients: RecipeIngredient[];
   onToggleIngredient: (index: number) => void;
   scaledIngredientQuantityLabels: string[];
}) {
   return (
      <>
         <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            <GemBadge count={ingredients.length} color={colors.coral} colorDark={colors.coralDark} />
         </View>
         <InventoryCard>
            <View style={styles.inventoryList}>
               {ingredients.map((ingredient, index) => (
                  <MemoIngredientRow
                     key={index}
                     index={index}
                     ingredient={ingredient}
                     quantityUnitLabel={scaledIngredientQuantityLabels[index] ?? ""}
                     checked={checkedIngredients.has(index)}
                     onToggle={onToggleIngredient}
                     isDark={false}
                  />
               ))}
            </View>
         </InventoryCard>
      </>
   );
}

export function RecipeDetailStepsSection({
   inferredMethods,
   isMascotNudgesEnabled,
   stepPathNudges,
   steps,
}: {
   inferredMethods: CookingMethod[];
   isMascotNudgesEnabled: boolean;
   stepPathNudges: Map<number, MascotNudge>;
   steps: RecipeStep[];
}) {
   return (
      <>
         <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>How to cook</Text>
         </View>
         <View style={styles.pathList}>
            {steps.map((step, index) => {
               const stepMethod = inferredMethods[index] ?? "generic";
               const isLast = index === steps.length - 1;

               const showNudge = index > 0 && index % 2 === 0 && !isLast;
               const pathNudge = stepPathNudges.get(index) ?? null;

               return (
                  <Fragment key={index}>
                     <RecipeStepPathItem
                        index={index}
                        step={step}
                        method={stepMethod}
                        isLast={isLast}
                     />
                     {showNudge && pathNudge ? (
                        <View style={styles.pathNudgeWrapper}>
                           <MascotNudgeHost
                              nudge={pathNudge}
                              enabled={isMascotNudgesEnabled}
                              disableHaptics={true}
                              reserveHeight={82}
                           />
                        </View>
                     ) : null}
                  </Fragment>
               );
            })}
         </View>
      </>
   );
}

export function RecipeDetailActionsBar({
   insetBottom,
   onAddToGrocery,
   onStartCooking,
}: {
   insetBottom: number;
   onAddToGrocery: () => void;
   onStartCooking: () => void;
}) {
   return (
      <View style={[styles.bottomBar, { paddingBottom: insetBottom + spacing.md }]}>
         <ChunkyActionButton
            title="Add to Grocery"
            onPress={onAddToGrocery}
            color="#F0F0F0"
            textColor={colors.textPrimary}
            style={styles.actionButtonFlex}
         />
         <ChunkyActionButton
            title="Start Cooking"
            onPress={onStartCooking}
            color={colors.coral}
            style={styles.actionButtonFlex}
         />
      </View>
   );
}

export function RecipeDetailCookbookSheetContent({
   availableCookbooks,
   errorMessage,
   isSaving,
   onToggleCookbook,
   selectedCookbookIdSet,
}: {
   availableCookbooks: CookbookSummary[] | undefined;
   errorMessage: string | null;
   isSaving: boolean;
   onToggleCookbook: (cookbookId: Id<"cookbooks">) => void;
   selectedCookbookIdSet: Set<Id<"cookbooks">>;
}) {
   return (
      <View style={styles.cookbookSheetContent}>
         {availableCookbooks === undefined ? (
            <Text style={styles.cookbookHelperText}>Loading cookbooks...</Text>
         ) : availableCookbooks.length === 0 ? (
            <Text style={styles.emptyCookbookText}>No cookbooks yet. Create one from the Cookbook tab.</Text>
         ) : (
            <View style={styles.cookbookChipWrap}>
               {availableCookbooks.map(cookbook => {
                  const selected = selectedCookbookIdSet.has(cookbook._id);
                  return (
                     <Pressable
                        key={cookbook._id}
                        onPress={() => onToggleCookbook(cookbook._id)}
                        style={[styles.cookbookChip, selected && styles.cookbookChipSelected]}
                     >
                        <Text style={[styles.cookbookChipText, selected && styles.cookbookChipTextSelected]}>
                           {cookbook.name}
                        </Text>
                     </Pressable>
                  );
               })}
            </View>
         )}
         {isSaving ? <Text style={styles.cookbookHelperText}>Saving cookbooks...</Text> : null}
         {errorMessage ? <Text style={styles.cookbookErrorText}>{errorMessage}</Text> : null}
      </View>
   );
}

const getCookingMethodTheme = (method: CookingMethod) => {
   switch (method) {
      case "frying":
         return { body: colors.red, ledge: colors.redDark };
      case "boiling":
         return { body: colors.blue, ledge: colors.blueDark };
      case "grilling":
         return { body: colors.coral, ledge: colors.coralDark };
      case "sauteing":
         return { body: colors.gold, ledge: colors.goldDark };
      case "baking":
         return { body: colors.accent, ledge: colors.accentDark };
      case "steaming":
         return { body: colors.blue, ledge: colors.blueDark };
      case "mixing":
         return { body: colors.secondary, ledge: colors.secondaryDark };
      case "plating":
         return { body: colors.purple, ledge: colors.purpleDark };
      case "chopping":
         return { body: "#1DD1A1", ledge: "#10AC84" };
      case "simmering":
         return { body: "#FF6B6B", ledge: "#EE5253" };
      case "roasting":
         return { body: colors.accent, ledge: colors.accentDark };
      case "braising":
         return { body: colors.coral, ledge: colors.coralDark };
      case "poaching":
         return { body: colors.blue, ledge: colors.blueDark };
      case "marinating":
         return { body: colors.secondary, ledge: colors.secondaryDark };
      case "resting":
         return { body: colors.purple, ledge: colors.purpleDark };
      case "pressure-cooking":
         return { body: colors.blue, ledge: colors.blueDark };
      case "slow-cooking":
         return { body: colors.red, ledge: colors.redDark };
      default:
         return { body: colors.blue, ledge: colors.blueDark };
   }
};

const styles = StyleSheet.create({
   imagePlaceholder: {
      width: "100%",
      height: 300,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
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
   headerCookbookRow: {
      marginTop: spacing.xs,
      flexDirection: "row",
   },
   headerBookmarkButton: {
      width: 48,
      height: 48,
   },
   headerBookmarkButtonLedge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 42,
      borderRadius: 14,
      backgroundColor: "#B9C2D1",
   },
   headerBookmarkButtonLedgeActive: {
      backgroundColor: "#CF8B1B",
   },
   headerBookmarkButtonBody: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 42,
      borderRadius: 14,
      backgroundColor: "#E5EAF3",
      borderWidth: 1.5,
      borderColor: "#CBD3E1",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
   },
   headerBookmarkButtonBodyActive: {
      backgroundColor: "#FFD65E",
      borderColor: "#F0B73A",
   },
   sourceHost: {
      ...typography.caption,
      color: colors.textSecondary,
      fontWeight: "600",
   },
   featureHighlightWrapper: {
      width: "100%",
      marginBottom: 8,
   },
   featureHighlightLedge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: -8,
      top: 8,
      borderRadius: 32,
      backgroundColor: colors.primary,
      overflow: "hidden",
   },
   featureHighlightBody: {
      backgroundColor: colors.primaryLight,
      borderRadius: 32,
      padding: spacing.lg,
      borderWidth: 3,
      borderColor: "rgba(255,255,255,0.2)",
      overflow: "hidden",
   },
   shimmerContainer: {
      position: "absolute",
      top: -100,
      bottom: -100,
      width: 150,
   },
   statsSection: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: spacing.md,
      paddingHorizontal: spacing.xs,
   },
   statBadgeContainer: {
      flex: 1,
      alignItems: "center",
      gap: 8,
   },
   statIconWrapper: {
      width: 56,
      height: 56,
   },
   statBadgeLedge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      top: 4,
      borderRadius: 28,
   },
   statBadgeBody: {
      flex: 1,
      borderRadius: 28,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.4)",
      overflow: "hidden",
      marginBottom: 4,
   },
   statBadgeIcon: {
      alignItems: "center",
      justifyContent: "center",
   },
   statBadgeTextContent: {
      alignItems: "center",
      gap: 1,
   },
   statBadgeLabel: {
      fontSize: 10,
      fontWeight: "800",
      color: colors.textInverse,
      opacity: 0.8,
      letterSpacing: 0.8,
   },
   statBadgeValue: {
      ...typography.label,
      color: "white",
      fontWeight: "900",
      fontSize: 14,
   },
   trophyShelfHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: spacing.sm,
   },
   trophyShelfTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
   },
   trophyShelfTitle: {
      ...typography.bodyBold,
      color: colors.textPrimary,
      fontSize: 14,
   },
   trophyShelfStrip: {
      backgroundColor: "#CE82FF12",
      borderRadius: 16,
      paddingVertical: spacing.sm,
   },
   trophyShelfScroll: {
      paddingHorizontal: spacing.md,
      gap: spacing.sm,
   },
   cookbookBadgeContainer: {
      minWidth: 100,
      height: 38,
      marginBottom: 4,
   },
   cookbookBadgeLedge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: -4,
      top: 4,
      borderRadius: 12,
      backgroundColor: "#B37FEB",
   },
   cookbookBadgeBody: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#CE82FF",
      borderRadius: 12,
      paddingHorizontal: spacing.sm,
      gap: 6,
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.4)",
      overflow: "hidden",
   },
   cookbookBadgeText: {
      ...typography.label,
      color: "white",
      fontWeight: "800",
      fontSize: 12,
      flex: 1,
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
      fontWeight: "900",
   },
   portionHeader: {
      marginBottom: spacing.md,
   },
   portionTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
   },
   portionTitle: {
      ...typography.bodyBold,
      color: colors.textPrimary,
      fontSize: 14,
   },
   portionDialRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.lg,
   },
   stepperButtonWrapper: {
      width: 54,
      height: 54,
   },
   stepperButtonText: {
      ...typography.h3,
      color: colors.textPrimary,
      fontSize: 28,
      lineHeight: 28,
      fontWeight: "800",
      marginTop: -2,
   },
   portionSlateContainer: {
      width: 100,
      height: 100,
      alignItems: "center",
      justifyContent: "center",
   },
   portionSlateLedge: {
      position: "absolute",
      width: 100,
      height: 100,
      borderRadius: 24,
      backgroundColor: "#3D8B4D",
      bottom: -8,
   },
   portionSlateBody: {
      width: 100,
      height: 100,
      borderRadius: 24,
      backgroundColor: "white",
      borderWidth: 2,
      borderColor: "#6BCB7740",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
   },
   portionSlateNumber: {
      fontSize: 42,
      fontWeight: "900",
      color: colors.textPrimary,
      lineHeight: 46,
   },
   portionSlateLabel: {
      fontSize: 10,
      fontWeight: "800",
      color: "#6BCB77",
      textTransform: "uppercase",
      letterSpacing: 1,
      marginTop: -4,
   },
   servingsErrorText: {
      ...typography.caption,
      color: colors.error,
      textAlign: "center",
   },
   inventoryList: {
      gap: 2,
   },
   ingredientRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
      backgroundColor: "white",
      borderRadius: 16,
      marginBottom: 2,
   },
   ingredientIconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: "#F8F9FA",
      alignItems: "center",
      justifyContent: "center",
   },
   ingredientTextContainer: {
      flex: 1,
   },
   ingredientText: {
      ...typography.body,
      color: colors.textPrimary,
      fontWeight: "700",
      fontSize: 15,
      opacity: 0.8,
   },
   ingredientFractionText: {
      fontSize: 13,
      lineHeight: 18,
      opacity: 0.8,
   },
   ingredientChecked: {
      textDecorationLine: "line-through",
      opacity: 0.4,
   },
   customCheckbox: {
      width: 26,
      height: 26,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: "#E2E8F0",
      backgroundColor: "#F8F9FA",
      alignItems: "center",
      justifyContent: "center",
   },
   customCheckboxChecked: {
      backgroundColor: colors.success,
      borderColor: colors.success,
   },
   inventoryCardWrapper: {
      width: "100%",
      height: 380,
      marginBottom: 8,
   },
   inventoryCardLedge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: -8,
      top: 8,
      borderRadius: 24,
      backgroundColor: "#E2E8F0",
      overflow: "hidden",
   },
   inventoryCardBody: {
      flex: 1,
      backgroundColor: "#F7F9FC",
      borderRadius: 24,
      padding: spacing.sm,
      borderWidth: 2,
      borderColor: "white",
      overflow: "hidden",
   },
   inventoryScrollView: {
      flex: 1,
      borderRadius: 22,
   },
   inventoryScrollContent: {
      paddingVertical: spacing.xs,
   },
   pathList: {
      gap: spacing.lg,
      paddingLeft: 4,
   },
   stepPathItem: {
      flexDirection: "row",
      gap: spacing.md,
   },
   stepPathLeft: {
      alignItems: "center",
      width: 32,
   },
   stepNumberWrapper: {
      width: 32,
      height: 32,
      zIndex: 2,
   },
   stepNumberLedge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: -2,
      top: 2,
      borderRadius: 16,
      opacity: 0.8,
   },
   stepNumberBody: {
      flex: 1,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1.5,
      borderColor: "rgba(255,255,255,0.3)",
      overflow: "hidden",
      marginBottom: 2,
   },
   stepNumberText: {
      fontSize: 14,
      fontWeight: "900",
      color: "white",
   },
   stepPathLine: {
      width: 4,
      flex: 1,
      marginTop: -2,
      marginBottom: -10,
      borderRadius: 2,
   },
   stepPathRight: {
      flex: 1,
      paddingBottom: spacing.sm,
   },
   stepPathHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 4,
   },
   stepPathTimer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
   },
   stepPathTimerText: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.textSecondary,
   },
   stepPathInstruction: {
      ...typography.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.textPrimary,
      opacity: 0.9,
   },
   methodSkillBadge: {
      height: 22,
      borderRadius: 12,
   },
   methodSkillBadgeLedge: {
      position: "absolute",
      bottom: -2,
      left: 0,
      right: 0,
      top: 2,
      borderRadius: 12,
      backgroundColor: "rgba(0,0,0,0.15)",
   },
   methodSkillBadgeBody: {
      flex: 1,
      paddingHorizontal: 12,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.2)",
   },
   methodSkillBadgeText: {
      fontSize: 10,
      fontWeight: "900",
      color: "white",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      textShadowColor: "rgba(0,0,0,0.1)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 1,
   },
   stepStageWrapper: {
      width: "100%",
      marginBottom: 4,
   },
   stepStageLedge: {
      position: "absolute",
      bottom: -4,
      left: 0,
      right: 0,
      top: 6,
      borderRadius: 20,
   },
   stepStageBody: {
      backgroundColor: "white",
      borderRadius: 20,
      padding: spacing.md,
      borderWidth: 2,
      borderColor: "#F0F0F0",
      overflow: "hidden",
   },
   pathNudgeWrapper: {
      marginVertical: spacing.sm,
      paddingLeft: 40,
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
   actionButtonFlex: {
      flex: 1,
   },
   cookbookSheetContent: {
      gap: spacing.sm,
      paddingTop: spacing.xs,
   },
   cookbookChipWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.xs,
   },
   cookbookChip: {
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
   },
   cookbookChipSelected: {
      borderColor: colors.primary,
      backgroundColor: `${colors.primary}16`,
   },
   cookbookChipText: {
      ...typography.caption,
      color: colors.textSecondary,
      fontWeight: "700",
   },
   cookbookChipTextSelected: {
      color: colors.primaryDark,
   },
   emptyCookbookText: {
      ...typography.caption,
      color: colors.textSecondary,
   },
   cookbookHelperText: {
      ...typography.caption,
      color: colors.textSecondary,
      marginTop: spacing.xs,
   },
   cookbookErrorText: {
      ...typography.caption,
      color: colors.error,
      marginTop: spacing.xs,
   },
});
