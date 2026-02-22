import * as Haptics from "expo-haptics";
import { Fragment, memo, useCallback, useEffect, useState, type ReactNode } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
   Easing,
   FadeIn,
   FadeOut,
   runOnJS,
   useAnimatedReaction,
   useAnimatedStyle,
   useSharedValue,
   withSequence,
   withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { CollectionIcon } from "@/components/cookbook/cookbook-icons";
import { IngredientIcon } from "@/components/ingredient/ingredient-icon";
import { QuantityLabel } from "@/components/ingredient/quantity-label";
import { MascotNudgeHost } from "@/components/mascot/mascot-nudge-host";
import { GamifiedBookmarkButton } from "@/components/recipe/detail/primitives/gamified-bookmark-button";
import {
   QuestIcon,
   TimerIcon,
   YieldIcon,
} from "@/components/recipe/detail/primitives/recipe-detail-icons";
import { ChunkyButton, GlossOverlay } from "@/components/ui/chunky";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import type { MascotNudge } from "@/lib/mascot/types";
import { deriveDepthPitColors } from "@/lib/utils/depth-colors";
import { formatSeconds } from "@/lib/utils/format-time";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";
import { formatCookingMethodLabel } from "@/lib/utils/infer-cooking-method";

type RecipeDoc = Doc<"recipes">;
type RecipeIngredient = RecipeDoc["ingredients"][number];
type RecipeStep = RecipeDoc["steps"][number];
type CookbookSummary = { _id: Id<"cookbooks">; name: string };
const INGREDIENT_CARD_HEIGHT = 380;
const recipeDetailColorConfig = {
   text: {
      inverse: colors.textInverse,
      onPrimaryStrong: colors.textOnPrimaryStrong,
      shadowSoft: colors.shadowSoft,
   },
   neutral: {
      buttonLedge: colors.buttonLedgeNeutral,
      whiteBorderSubtle: colors.overlaySubtle,
      whiteBorderSoft: colors.overlaySoftOnDark,
      whiteGlossStrong: colors.overlaySoftOnDark,
      whiteGlossSoft: colors.overlaySoft,
      sheetTopBorder: colors.surfaceBorderStrong,
      sheetShadow: "#000",
   },
   controls: {
      saveBody: colors.successButton,
      saveLedge: colors.successButtonDark,
      startBody: colors.dangerButton,
      startLedge: colors.dangerButtonDark,
   },
   methodFallback: {
      choppingBody: "#1DD1A1",
      choppingLedge: "#10AC84",
      simmeringBody: "#FF6B6B",
      simmeringLedge: "#EE5253",
   },
   bookmark: {
      body: "#E5EAF3",
      border: "#CBD3E1",
      activeBody: "#FFD65E",
      activeBorder: "#F0B73A",
   },
   cookbook: {
      shelfIcon: "#A1887F",
      shelfStripBackground: "#A1887F12",
      badgeLedge: "#4E342E",
      badgeBody: "#A1887F",
   },
   portion: {
      ledge: "#CBA46C",
      body: "#F9ECCC",
      border: "#E5C992",
      title: "#8B6F49",
      valueBadgeBackground: "#FFFCF4",
      valueText: "#D07C44",
   },
   ingredients: {
      rowBorder: "rgba(74, 46, 27, 0.1)",
      iconBoxBackground: "#F8F9FA",
      inventoryLedge: "#2D1D10",
      inventoryBody: colors.creamWarm,
      inventoryBorder: colors.textOnPrimaryStrong,
   },
} as const;

export { GamifiedBookmarkButton, QuestIcon, TimerIcon, YieldIcon };

function InventoryCard({ children }: { children: ReactNode }) {
   return (
      <View style={styles.inventoryCardWrapper}>
         <View style={styles.inventoryCardLedge} />
         <View style={styles.inventoryCardBody}>
            <ScrollView
               style={styles.inventoryScrollView}
               contentContainerStyle={styles.inventoryScrollContent}
               showsVerticalScrollIndicator={true}
               nestedScrollEnabled={true}
               scrollEnabled={true}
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
   const depth = 1;
   const height = 24;
   const radius = height / 2;
   const { pitFill, pitBorder } = deriveDepthPitColors(theme.ledge);

   // Refined aesthetic constants
   const contentPaddingTop = Math.max(1, Math.min(2, Math.round(height * 0.04)));
   const contentBottomOffset = Math.max(1, depth - 2);

   return (
      <View style={{ height: height + depth, alignSelf: "flex-start" }}>
         {/* Hole / Pit */}
         <View
            style={[
               styles.badgeHole,
               {
                  top: depth,
                  borderRadius: radius,
                  backgroundColor: pitFill,
                  borderColor: pitBorder,
               },
            ]}
         />

         <View
            style={[
               styles.badgeBody,
               {
                  height,
                  backgroundColor: theme.body,
                  borderColor: theme.ledge,
                  borderRadius: radius,
                  paddingHorizontal: 12,
                  position: "relative", // Let body drive the width
               },
            ]}
         >
            {/* Content Segment */}
            <View
               style={[
                  styles.badgeContent,
                  {
                     paddingTop: contentPaddingTop,
                     marginBottom: contentBottomOffset,
                  },
               ]}
            >
               <Text style={styles.methodSkillBadgeText}>{formatCookingMethodLabel(method)}</Text>
            </View>

            {/* Bottom Bevel */}
            <View
               style={[
                  styles.badgeBevel,
                  { backgroundColor: theme.ledge, height: Math.max(2, depth) },
               ]}
            />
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
   const depth = 4;
   const size = 32;
   const radius = 16;
   const { pitFill, pitBorder } = deriveDepthPitColors(theme.ledge);

   // Refined aesthetic constants
   const innerRadius = Math.max(radius - 2, 0);
   const glossInset = Math.max(3, Math.min(5, Math.round(radius * 0.15)));
   const glossHeight = Math.max(10, Math.min(12, size * 0.36));
   const glossRadius = Math.max(innerRadius - glossInset + 1, 0);
   const contentPaddingTop = Math.max(1, Math.min(2, Math.round(size * 0.04)));
   const contentBottomOffset = Math.max(1, depth - 2);

   return (
      <View style={{ width: size, height: size + depth }}>
         {/* Hole / Pit */}
         <View
            style={[
               styles.badgeHole,
               {
                  top: depth,
                  borderRadius: radius,
                  backgroundColor: pitFill,
                  borderColor: pitBorder,
               },
            ]}
         />

         {/* Body */}
         <View
            style={[
               styles.badgeBody,
               {
                  width: size,
                  height: size,
                  backgroundColor: theme.body,
                  borderColor: theme.ledge,
                  borderRadius: radius,
                  position: "relative",
               },
            ]}
         >
            {/* Gloss Overlay */}
            <View
               style={[
                  styles.buttonGloss,
                  {
                     top: glossInset,
                     left: glossInset,
                     right: glossInset,
                     height: glossHeight,
                     borderRadius: glossRadius,
                  },
               ]}
            />

            {/* Content */}
            <View
               style={[
                  styles.badgeContent,
                  {
                     paddingTop: contentPaddingTop,
                     marginBottom: contentBottomOffset,
                  },
               ]}
            >
               <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>

            {/* Bottom Bevel */}
            <View style={[styles.badgeBevel, { backgroundColor: theme.ledge, height: 3 }]} />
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
            {!isLast && (
               <View style={[styles.stepPathLine, { backgroundColor: `${theme.body}40` }]} />
            )}
         </View>
         <View style={styles.stepPathRight}>
            <View style={styles.stepPathHeader}>
               <MethodSkillBadge method={method} theme={theme} />
               {step.durationSeconds ? (
                  <View style={styles.stepPathTimer}>
                     <TimerIcon size={14} color={colors.textSecondary} />
                     <Text style={styles.stepPathTimerText}>
                        {formatSeconds(step.durationSeconds)}
                     </Text>
                  </View>
               ) : null}
            </View>
            <Text style={styles.stepPathInstruction}>{step.instruction}</Text>
         </View>
      </View>
   );
});

function CookbookBadge({ name }: { name: string }) {
   return (
      <View style={styles.cookbookBadgeContainer}>
         <View style={styles.cookbookBadgeLedge} />
         <View style={styles.cookbookBadgeBody}>
            <GlossOverlay variant="header" />
            <View style={styles.cookbookBadgeIconWrap}>
               <CollectionIcon size={14} color={recipeDetailColorConfig.cookbook.badgeBody} />
            </View>
            <Text style={styles.cookbookBadgeText} numberOfLines={2}>
               {name}
            </Text>
         </View>
      </View>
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
   const quantityScale = useSharedValue(1);
   const quantityOpacity = useSharedValue(1);

   // Animate quantities when serving size changes
   useEffect(() => {
      quantityScale.value = withSequence(
         withTiming(1.05, { duration: 150 }),
         withTiming(1, { duration: 250 }),
      );
      quantityOpacity.value = withSequence(
         withTiming(0.6, { duration: 150 }),
         withTiming(1, { duration: 250 }),
      );
   }, [quantityUnitLabel, quantityScale, quantityOpacity]);

   const quantityAnimatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: quantityScale.value }],
      opacity: quantityOpacity.value,
   }));

   const handlePress = useCallback(() => {
      if (Platform.OS === "ios") {
         void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onToggle(index);
   }, [index, onToggle]);

   return (
      <Pressable onPress={handlePress} style={styles.ingredientRow}>
         <View style={styles.ingredientIconBox}>
            <IngredientIcon
               iconKey={ingredient.iconKey}
               ingredientName={ingredient.normalizedName ?? ingredient.name}
               size={32}
            />
         </View>
         <Animated.View style={[styles.ingredientTextContainer, quantityAnimatedStyle]}>
            <QuantityLabel
               quantityUnitLabel={quantityUnitLabel}
               ingredientName={ingredient.name}
               textStyle={[
                  styles.ingredientText,
                  isDark && { color: recipeDetailColorConfig.text.inverse },
                  checked && styles.ingredientChecked,
                  checked && isDark && { opacity: 0.6 },
               ]}
               fractionTextStyle={styles.ingredientFractionText}
            />
         </Animated.View>
         <View style={[styles.customCheckbox, checked && styles.customCheckboxChecked]}>
            <GlossOverlay variant="button" />
            {checked && (
               <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                  <Path
                     d="M20 6L9 17L4 12"
                     stroke={recipeDetailColorConfig.text.inverse}
                     strokeWidth={3}
                     strokeLinecap="round"
                     strokeLinejoin="round"
                  />
               </Svg>
            )}
         </View>
      </Pressable>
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

export function RecipeDetailCookbookShelf({ cookbooks }: { cookbooks: CookbookSummary[] }) {
   return (
      <View style={styles.trophyShelfWrapper}>
         <View style={styles.trophyShelfLedge} />
         <View style={styles.trophyShelfBody}>
            <View style={styles.trophyShelfHeader}>
               <View style={styles.trophyShelfTitleRow}>
                  <CollectionIcon size={16} color={recipeDetailColorConfig.text.onPrimaryStrong} />
                  <Text style={styles.trophyShelfTitle}>COOKBOOKS</Text>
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
         </View>
      </View>
   );
}

function CompactPortionStepper({
   decrementDisabled,
   displayServings,
   incrementDisabled,
   onDecrement,
   onIncrement,
}: {
   decrementDisabled: boolean;
   displayServings: number;
   incrementDisabled: boolean;
   onDecrement: () => void;
   onIncrement: () => void;
}) {
   return (
      <View style={styles.compactPortionContainer}>
         <Pressable
            onPress={onDecrement}
            disabled={decrementDisabled}
            style={[styles.compactPortionBtn, decrementDisabled && { opacity: 0.5 }]}
         >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
               <Path
                  d="M5 12H19"
                  stroke={colors.textSecondary}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
               />
            </Svg>
         </Pressable>

         <View style={styles.compactPortionValueBox}>
            <Text style={styles.compactPortionValueText}>{displayServings}</Text>
            <Text style={styles.compactPortionLabelText}>serv</Text>
         </View>

         <Pressable
            onPress={onIncrement}
            disabled={incrementDisabled}
            style={[styles.compactPortionBtn, incrementDisabled && { opacity: 0.5 }]}
         >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
               <Path
                  d="M12 5V19M5 12H19"
                  stroke={colors.textSecondary}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
               />
            </Svg>
         </Pressable>
      </View>
   );
}

export function RecipeDetailIngredientsSection({
   checkedIngredients,
   ingredients,
   onToggleIngredient,
   scaledIngredientQuantityLabels,
   // Portion Control Props
   displayServings,
   decrementDisabled,
   incrementDisabled,
   onDecrement,
   onIncrement,
   servingsError,
}: {
   checkedIngredients: ReadonlySet<number>;
   ingredients: RecipeIngredient[];
   onToggleIngredient: (index: number) => void;
   scaledIngredientQuantityLabels: string[];
   // Portion Control Props
   displayServings: number;
   decrementDisabled: boolean;
   incrementDisabled: boolean;
   onDecrement: () => void;
   onIncrement: () => void;
   servingsError: string | null | undefined;
}) {
   const checkedCount = checkedIngredients.size;
   const [displayedCheckedCount, setDisplayedCheckedCount] = useState(checkedCount);
   const animatedCheckedCount = useSharedValue(checkedCount);
   const totalCount = ingredients.length;
   const hasChecklistProgress = checkedCount > 0 || displayedCheckedCount > 0;

   const commitDisplayedCheckedCount = useCallback((nextValue: number) => {
      setDisplayedCheckedCount(nextValue);
   }, []);

   useEffect(() => {
      animatedCheckedCount.value = withTiming(checkedCount, {
         duration: 220,
         easing: Easing.out(Easing.cubic),
      });
   }, [animatedCheckedCount, checkedCount]);

   useAnimatedReaction(
      () => Math.round(animatedCheckedCount.value),
      (nextValue, previousValue) => {
         if (nextValue !== previousValue) {
            runOnJS(commitDisplayedCheckedCount)(nextValue);
         }
      },
      [commitDisplayedCheckedCount],
   );

   return (
      <View style={styles.ingredientsSection}>
         <View style={styles.sectionHeader}>
            <View style={styles.ingredientsHeaderTitleGroup}>
               <Text style={styles.sectionTitle}>Ingredients</Text>
               {hasChecklistProgress ? (
                  <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)}>
                     <Text style={styles.ingredientsProgressText}>
                        {displayedCheckedCount}/{totalCount} ready
                     </Text>
                  </Animated.View>
               ) : null}
            </View>
            <CompactPortionStepper
               displayServings={displayServings}
               decrementDisabled={decrementDisabled}
               incrementDisabled={incrementDisabled}
               onDecrement={onDecrement}
               onIncrement={onIncrement}
            />
         </View>
         {servingsError ? (
            <Text style={[styles.errorText, { marginBottom: spacing.sm, textAlign: "right" }]}>
               {servingsError}
            </Text>
         ) : null}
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
      </View>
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
                           <View style={styles.pathNudgeDivider} />
                           <MascotNudgeHost
                              nudge={pathNudge}
                              enabled={isMascotNudgesEnabled}
                              disableHaptics={true}
                              reserveHeight={82}
                           />
                           <View style={styles.pathNudgeDivider} />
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
   onStartCooking,
}: {
   insetBottom: number;
   onStartCooking: () => void;
}) {
   return (
      <View style={[styles.bottomBar, { paddingBottom: insetBottom + spacing.md }]}>
         <ChunkyButton
            title="START COOKING"
            onPress={onStartCooking}
            color={recipeDetailColorConfig.controls.startBody}
            ledgeColor={recipeDetailColorConfig.controls.startLedge}
            textColor={recipeDetailColorConfig.text.inverse}
            height={64}
            depth={3}
            radius={24}
            hapticStyle={Haptics.ImpactFeedbackStyle.Heavy}
            textStyle={{ fontSize: 18, fontWeight: "900", letterSpacing: 1 }}
            style={{ width: "100%" }}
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
            <Text style={styles.emptyCookbookText}>
               No cookbooks yet. Create one from the Cookbook tab.
            </Text>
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
                        <Text
                           style={[
                              styles.cookbookChipText,
                              selected && styles.cookbookChipTextSelected,
                           ]}
                        >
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
   // Replacing highly saturated game colors with softer, "premium-cozy" culinary tones.
   switch (method) {
      case "frying":
         return { body: "#E57373", ledge: "#C62828" }; // Muted warm red
      case "boiling":
         return { body: "#64B5F6", ledge: "#1565C0" }; // Soft blue
      case "grilling":
         return { body: "#FF8A65", ledge: "#D84315" }; // Burnt orange
      case "sauteing":
         return { body: "#FFD54F", ledge: "#F57F17" }; // Soft gold
      case "baking":
         return { body: "#A1887F", ledge: "#4E342E" }; // Warm brown
      case "steaming":
         return { body: "#81C784", ledge: "#2E7D32" }; // Sage green
      case "mixing":
         return { body: "#9575CD", ledge: "#4527A0" }; // Muted purple
      case "plating":
         return { body: "#F06292", ledge: "#C2185B" }; // Soft rose
      case "chopping":
         return {
            body: recipeDetailColorConfig.methodFallback.choppingBody,
            ledge: recipeDetailColorConfig.methodFallback.choppingLedge,
         };
      case "simmering":
         return {
            body: recipeDetailColorConfig.methodFallback.simmeringBody,
            ledge: recipeDetailColorConfig.methodFallback.simmeringLedge,
         };
      case "roasting":
         return { body: "#8D6E63", ledge: "#3E2723" }; // Deep warm brown
      case "braising":
         return { body: "#D4E157", ledge: "#9E9D24" }; // Olive tone
      case "poaching":
         return { body: "#4DD0E1", ledge: "#00838F" }; // Pale cyan
      case "marinating":
         return { body: "#BA68C8", ledge: "#6A1B9A" }; // Soft magenta
      case "resting":
         return { body: "#B0BEC5", ledge: "#455A64" }; // Blue grey
      case "pressure-cooking":
         return { body: "#7986CB", ledge: "#283593" }; // Indigo
      case "slow-cooking":
         return { body: "#E53935", ledge: "#B71C1C" }; // Rich red
      default:
         return { body: "#90CAF9", ledge: "#1976D2" }; // Default soft blue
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
   },
   headerBookmarkButtonHole: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      borderRadius: 14,
      borderWidth: 2,
   },
   headerBookmarkButtonBody: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      borderRadius: 14,
      backgroundColor: recipeDetailColorConfig.bookmark.body,
      borderWidth: 2,
      borderBottomWidth: 0,
      borderColor: recipeDetailColorConfig.bookmark.border,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
   },
   headerBookmarkButtonBodyActive: {
      backgroundColor: recipeDetailColorConfig.bookmark.activeBody,
      borderColor: recipeDetailColorConfig.bookmark.activeBorder,
   },
   headerBookmarkButtonGloss: {
      position: "absolute",
      top: 2,
      left: 2,
      right: 2,
      height: "40%",
      backgroundColor: recipeDetailColorConfig.neutral.whiteGlossStrong,
      borderRadius: 10,
      zIndex: 1,
   },
   headerBookmarkIconContent: {
      marginBottom: 4,
      zIndex: 2,
   },
   headerBookmarkButtonBevel: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: 6,
      zIndex: 1,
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
      borderColor: recipeDetailColorConfig.neutral.whiteBorderSubtle,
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
      borderColor: recipeDetailColorConfig.neutral.whiteBorderSoft,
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
      color: recipeDetailColorConfig.text.inverse,
      fontWeight: "900",
      fontSize: 14,
   },
   // Trophy Shelf Styles
   trophyShelfWrapper: {
      width: "100%",
      marginBottom: spacing.md,
   },
   trophyShelfLedge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: -4,
      top: 4,
      borderRadius: 20,
      backgroundColor: recipeDetailColorConfig.neutral.sheetTopBorder,
   },
   trophyShelfBody: {
      backgroundColor: recipeDetailColorConfig.text.inverse,
      borderRadius: 20,
      padding: 12,
      paddingBottom: 16,
      borderWidth: 2,
      borderColor: recipeDetailColorConfig.neutral.sheetTopBorder,
   },
   trophyShelfHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.xs,
   },
   trophyShelfTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
   },
   trophyShelfTitle: {
      fontSize: 13,
      fontWeight: "900",
      color: recipeDetailColorConfig.text.onPrimaryStrong,
      letterSpacing: 1,
   },
   trophyShelfStrip: {
      backgroundColor: recipeDetailColorConfig.cookbook.shelfStripBackground,
      borderRadius: 14,
      paddingVertical: 10,
      borderWidth: 1.5,
      borderColor: recipeDetailColorConfig.bookmark.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 2,
   },
   trophyShelfScroll: {
      paddingHorizontal: 10,
      gap: 10,
   },

   // Cookbook Badge (The Book)
   cookbookBadgeContainer: {
      width: 76,
      height: 94,
      marginBottom: 4,
      marginRight: 2,
   },
   cookbookBadgeLedge: {
      position: "absolute",
      left: 0,
      right: -3,
      bottom: -4,
      top: 3,
      borderRadius: 12,
      backgroundColor: recipeDetailColorConfig.cookbook.badgeLedge,
   },
   cookbookBadgeBody: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: recipeDetailColorConfig.cookbook.badgeBody,
      borderRadius: 12,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.sm,
      gap: spacing.xs,
      borderWidth: 1.5,
      borderColor: recipeDetailColorConfig.neutral.sheetTopBorder,
      overflow: "hidden",
   },
   cookbookBadgeIconWrap: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: recipeDetailColorConfig.text.inverse,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
   },
   cookbookBadgeText: {
      ...typography.label,
      color: recipeDetailColorConfig.text.inverse,
      fontWeight: "900",
      fontSize: 11,
      textAlign: "center",
      lineHeight: 12,
      textShadowColor: "rgba(0,0,0,0.1)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 0,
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
   ingredientsHeaderTitleGroup: {
      flexDirection: "column",
      alignItems: "flex-start",
      justifyContent: "center",
      gap: spacing.xs,
      flexShrink: 1,
   },
   ingredientsProgressText: {
      ...typography.caption,
      fontSize: 11,
      fontWeight: "600",
      color: colors.textSecondary,
      opacity: 0.82,
   },
   // Compact Portion Stepper
   compactPortionContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
   },
   compactPortionBtn: {
      width: 28,
      height: 28,
      alignItems: "center",
      justifyContent: "center",
   },
   compactPortionValueBox: {
      flexDirection: "row",
      alignItems: "baseline",
      paddingHorizontal: spacing.xs,
      gap: 1,
   },
   compactPortionValueText: {
      ...typography.label,
      fontSize: 14,
      fontWeight: "800",
      color: colors.textPrimary,
   },
   compactPortionLabelText: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.textSecondary,
   },
   inventoryList: {
      gap: 2,
   },
   ingredientRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
      backgroundColor: recipeDetailColorConfig.text.inverse,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: recipeDetailColorConfig.ingredients.rowBorder,
      marginBottom: spacing.xs,
   },
   ingredientIconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: recipeDetailColorConfig.ingredients.iconBoxBackground,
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
      width: 32,
      height: 32,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: recipeDetailColorConfig.text.inverse,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
   },
   customCheckboxChecked: {
      backgroundColor: recipeDetailColorConfig.controls.saveBody,
      borderColor: recipeDetailColorConfig.controls.saveLedge,
   },
   inventoryCardWrapper: {
      width: "100%",
      height: INGREDIENT_CARD_HEIGHT,
      borderRadius: 24,
      overflow: "hidden",
   },
   inventoryCardLedge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      top: 8,
      borderRadius: 24,
      backgroundColor: recipeDetailColorConfig.ingredients.inventoryLedge,
   },
   inventoryCardBody: {
      flex: 1,
      minHeight: 0,
      backgroundColor: recipeDetailColorConfig.ingredients.inventoryBody,
      borderRadius: 24,
      padding: spacing.md,
      marginBottom: 4,
      borderWidth: 3,
      borderColor: recipeDetailColorConfig.ingredients.inventoryBorder,
      overflow: "hidden",
   },
   inventoryScrollView: {
      flex: 1,
      minHeight: 0,
      borderRadius: 22,
   },
   inventoryScrollContent: {
      paddingVertical: spacing.xs,
      paddingBottom: spacing.md,
   },
   ingredientsSection: {
      width: "100%",
      gap: spacing.xs,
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
   badgeHole: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      borderWidth: 1.5,
   },
   badgeBody: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      borderWidth: 1.5,
      borderBottomWidth: 0,
      overflow: "hidden",
      alignItems: "center",
      justifyContent: "center",
   },
   badgeBevel: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 1,
   },
   stepNumberText: {
      fontSize: 14,
      fontWeight: "900",
      color: recipeDetailColorConfig.text.inverse,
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
      paddingBottom: spacing.xl,
      paddingTop: 4,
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
   badgeContent: {
      zIndex: 2,
   },
   methodSkillBadgeText: {
      fontSize: 10,
      fontWeight: "900",
      color: recipeDetailColorConfig.text.inverse,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      textShadowColor: recipeDetailColorConfig.text.shadowSoft,
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 1,
   },

   pathNudgeWrapper: {
      marginVertical: spacing.lg,
      paddingLeft: 32,
      paddingRight: spacing.sm,
      gap: spacing.sm,
   },
   pathNudgeDivider: {
      height: 1,
      backgroundColor: "rgba(0,0,0,0.06)",
      borderRadius: 1,
   },
   bottomBar: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: recipeDetailColorConfig.text.inverse,
      paddingTop: spacing.md,
      paddingHorizontal: spacing.lg,
      borderTopWidth: 1.2,
      borderTopColor: recipeDetailColorConfig.neutral.sheetTopBorder,
      flexDirection: "row",
      justifyContent: "center",
      shadowColor: recipeDetailColorConfig.neutral.sheetShadow,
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
   errorText: {
      ...typography.caption,
      color: colors.error,
      marginTop: spacing.xs,
      textAlign: "center",
   },
   buttonGloss: {
      position: "absolute",
      top: 2,
      left: 2,
      right: 2,
      height: "40%",
      backgroundColor: recipeDetailColorConfig.neutral.whiteGlossSoft,
      borderRadius: 10,
      zIndex: 1,
   },
});
