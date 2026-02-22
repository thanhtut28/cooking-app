import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useCallback, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

import { CookbookBottomSheet } from "@/components/cookbook/cookbook-bottom-sheet";
import { RecipeDetailDashboardHUD, WavyTopMask } from "@/components/recipe/detail/hero-hud";
import { useRecipeCookbookMembership } from "@/components/recipe/detail/hooks/use-recipe-cookbook-membership";
import { useRecipeDetailData } from "@/components/recipe/detail/hooks/use-recipe-detail-data";
import { useRecipeDetailMascot } from "@/components/recipe/detail/hooks/use-recipe-detail-mascot";
import {
   ImagePlaceholder,
   RecipeDetailActionsBar,
   RecipeDetailCookbookSheetContent,
   RecipeDetailCookbookShelf,
   RecipeDetailIngredientsSection,
   RecipeDetailStepsSection,
} from "@/components/recipe/detail/recipe-detail-sections";
import { NutritionSection } from "@/components/recipe/nutrition-section";
import { ChunkyBackButton, ChunkyButton } from "@/components/ui/chunky";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Id } from "@/convex/_generated/dataModel";
import { useRecipeDetailState } from "@/lib/hooks/use-recipe-detail-state";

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

interface RecipeDetailScreenContainerProps {
   readonly recipeId: Id<"recipes"> | null;
   readonly insetsTop: number;
   readonly insetsBottom: number;
   readonly onBack: () => void;
   readonly onStartCooking: (recipeId: Id<"recipes">) => void;
}

export function RecipeDetailScreenContainer({
   recipeId,
   insetsTop,
   insetsBottom,
   onBack,
   onStartCooking,
}: RecipeDetailScreenContainerProps) {
   const {
      recipe,
      availableCookbooks,
      recipeCookbooks,
      isOnline,
      isInvalidRecipeId,
      isRecipeLoading,
      isRecipeMissing,
   } = useRecipeDetailData(recipeId);

   const {
      checkedIngredients,
      decrementServings,
      displayServings,
      incrementServings,
      inferredMethods,
      isNutritionLoading,
      nutritionError,
      scaledIngredientQuantityLabels,
      servingsError,
      toggleIngredient,
   } = useRecipeDetailState(recipe);

   const {
      selectedCookbookIdSet,
      assignedCookbooks,
      hasAssignedCookbooks,
      isSavingCookbookMembership,
      cookbookMembershipError,
      isCookbookSheetOpen,
      openCookbookSheet,
      closeCookbookSheet,
      toggleCookbookMembership,
   } = useRecipeCookbookMembership({
      recipe,
      availableCookbooks,
      recipeCookbooks,
   });

   const { heroNudge, isMascotNudgesEnabled, stepPathNudges, handleHeroNudgePress } =
      useRecipeDetailMascot({
         recipe,
         checkedIngredientCount: checkedIngredients.size,
         displayServings,
         nutritionError,
         servingsError,
         cookbookMembershipError,
      });

   const [isScrolledPastImage, setIsScrolledPastImage] = useState(false);

   const sourceHost = useMemo(() => (recipe ? getSourceHost(recipe.sourceUrl) : null), [recipe]);
   const xpEstimate = useMemo(
      () => (recipe ? Math.round(recipe.cookTimeMinutes * 3 + recipe.steps.length * 5) : 0),
      [recipe],
   );
   const scrollContentContainerStyle = useMemo(
      () => ({ paddingBottom: 120 + insetsBottom }),
      [insetsBottom],
   );

   const handleScroll = useCallback((event: { nativeEvent: { contentOffset: { y: number } } }) => {
      const offsetY = event.nativeEvent.contentOffset.y;
      const threshold = 200;
      setIsScrolledPastImage(offsetY >= threshold);
   }, []);

   const handleStartCooking = useCallback(() => {
      if (!recipe) {
         return;
      }

      onStartCooking(recipe._id);
   }, [onStartCooking, recipe]);

   if (isInvalidRecipeId) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insetsTop }]}>
            <Text style={styles.errorText}>Invalid recipe id</Text>
            <ChunkyButton
               title="Go Back"
               onPress={onBack}
               color={colors.coral}
               ledgeColor={colors.coralDark}
               hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
               style={styles.backFallbackButton}
            />
         </View>
      );
   }

   if (isRecipeLoading) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insetsTop }]}>
            <LoadingSpinner messages={["Loading recipe..."]} />
         </View>
      );
   }

   if (isRecipeMissing || !recipe) {
      return (
         <View style={[styles.loadingContainer, { paddingTop: insetsTop }]}>
            <Text style={styles.errorText}>
               {isOnline
                  ? "Recipe not found"
                  : "Recipe not available offline yet. Connect to sync it first."}
            </Text>
            <ChunkyButton
               title="Go Back"
               onPress={onBack}
               color={colors.coral}
               ledgeColor={colors.coralDark}
               hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
               style={styles.backFallbackButton}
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

         <ChunkyBackButton
            onPress={onBack}
            style={[
               styles.backButton,
               {
                  top: insetsTop + spacing.sm,
               },
            ]}
         />

         {isScrolledPastImage ? (
            <View
               style={[
                  styles.topInsetOverlay,
                  {
                     height: insetsTop,
                  },
               ]}
            />
         ) : null}

         <ScrollView
            style={styles.flex}
            contentContainerStyle={scrollContentContainerStyle}
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
         >
            <View style={styles.bannerSpacer} />

            <View style={styles.toyBoxContent}>
               <View style={styles.warmBackground} />
               <WavyTopMask color="#FFFAF5" />

               <Animated.View entering={FadeInUp.duration(600).delay(50)}>
                  <RecipeDetailDashboardHUD
                     title={recipe.title}
                     source={recipe.source}
                     sourceHost={sourceHost}
                     difficulty={recipe.difficulty}
                     cookTimeMinutes={recipe.cookTimeMinutes}
                     displayServings={displayServings}
                     xpEstimate={xpEstimate}
                     hasAssignedCookbooks={hasAssignedCookbooks}
                     onBookmarkPress={openCookbookSheet}
                     heroNudge={heroNudge}
                     isMascotNudgesEnabled={isMascotNudgesEnabled}
                     onHeroNudgePress={handleHeroNudgePress}
                  />
               </Animated.View>

               <Animated.View
                  entering={FadeInUp.duration(600).delay(80)}
                  style={styles.sectionContainer}
               >
                  <RecipeDetailIngredientsSection
                     ingredients={recipe.ingredients}
                     checkedIngredients={checkedIngredients}
                     scaledIngredientQuantityLabels={scaledIngredientQuantityLabels}
                     onToggleIngredient={toggleIngredient}
                     // Portion Control Props
                     displayServings={displayServings}
                     decrementDisabled={displayServings <= 1}
                     incrementDisabled={displayServings >= 20}
                     onDecrement={decrementServings}
                     onIncrement={incrementServings}
                     servingsError={servingsError}
                  />
               </Animated.View>

               <Animated.View
                  entering={FadeInUp.duration(600).delay(140)}
                  style={styles.sectionContainer}
               >
                  <RecipeDetailStepsSection
                     steps={recipe.steps}
                     inferredMethods={inferredMethods}
                     stepPathNudges={stepPathNudges}
                     isMascotNudgesEnabled={isMascotNudgesEnabled}
                  />
               </Animated.View>

               {hasAssignedCookbooks ? (
                  <Animated.View
                     entering={FadeInUp.duration(600).delay(170)}
                     style={styles.sectionContainer}
                  >
                     <RecipeDetailCookbookShelf cookbooks={assignedCookbooks} />
                  </Animated.View>
               ) : null}

               <Animated.View
                  entering={FadeInUp.duration(600).delay(200)}
                  style={styles.sectionContainer}
               >
                  <NutritionSection
                     nutrition={recipe.nutrition}
                     baseServings={recipe.servings}
                     currentServings={displayServings}
                     loading={isNutritionLoading && !recipe.nutrition}
                     errorMessage={nutritionError ?? servingsError}
                  />
               </Animated.View>
            </View>
         </ScrollView>

         <RecipeDetailActionsBar insetBottom={insetsBottom} onStartCooking={handleStartCooking} />

         <CookbookBottomSheet visible={isCookbookSheetOpen} onClose={closeCookbookSheet}>
            <RecipeDetailCookbookSheetContent
               availableCookbooks={availableCookbooks}
               selectedCookbookIdSet={selectedCookbookIdSet}
               onToggleCookbook={toggleCookbookMembership}
               isSaving={isSavingCookbookMembership}
               errorMessage={cookbookMembershipError}
            />
         </CookbookBottomSheet>
      </View>
   );
}

const styles = StyleSheet.create({
   flex: {
      flex: 1,
   },
   container: {
      flex: 1,
      backgroundColor: "#FFFAF5",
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
      height: 270,
   },
   toyBoxContent: {
      paddingHorizontal: spacing.lg,
      gap: spacing.lg,
      backgroundColor: "transparent",
      paddingTop: spacing.md,
      paddingBottom: spacing.xl * 2,
   },
   warmBackground: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "#FFFAF5",
   },
   sectionContainer: {
      gap: spacing.sm,
      marginBottom: spacing.md,
   },
   errorText: {
      ...typography.body,
      color: colors.textSecondary,
   },
   backFallbackButton: {
      width: 120,
   },
   backButton: {
      position: "absolute",
      left: spacing.lg,
      zIndex: 1000,
   },
   topInsetOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: "#FFFAF5",
      zIndex: 999,
   },
});
