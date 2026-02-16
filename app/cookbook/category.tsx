import { usePaginatedQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect } from "react";
import {
   ActivityIndicator,
   FlatList,
   Platform,
   Pressable,
   StyleSheet,
   Text,
   View,
} from "react-native";
import Animated, {
   Easing,
   useAnimatedStyle,
   useSharedValue,
   withRepeat,
   withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { RecipeCard } from "@/components/recipe/recipe-card";
import { CuisineFlagIcon } from "@/components/ui/cuisine-flag-icon";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { getCuisineCountryMeta, getCuisineDisplayName } from "@/lib/utils/cuisine-country";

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

function toTitleCase(value: string): string {
   return value
      .split(/\s+/)
      .filter(Boolean)
      .map(part => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
      .join(" ");
}

function getFirstParam(value: string | string[] | undefined): string | undefined {
   if (Array.isArray(value)) {
      return value[0];
   }

   return value;
}

function getCategoryTitle(filter: string, value?: string): string {
   switch (filter) {
      case "all":
         return "All Recipes";
      case "quick":
         return "Quick Meals";
      case "difficulty":
         return value ? `${toTitleCase(value)} Recipes` : "By Difficulty";
      case "cuisine":
         return value ? `${getCuisineDisplayName(value)} Cuisine` : "By Cuisine";
      case "collection":
         return "Collection";
      default:
         return "Recipes";
   }
}

type CategoryFilter = "all" | "quick" | "difficulty" | "cuisine" | "collection";

function parseCategoryFilter(value: string | undefined): CategoryFilter {
   switch (value) {
      case "quick":
      case "difficulty":
      case "cuisine":
      case "collection":
         return value;
      case "all":
      default:
         return "all";
   }
}

export default function CategoryScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const { status: userStatus, userId, errorMessage: userErrorMessage, retry } = useDevUser();
   const params = useLocalSearchParams<{ filter?: string; value?: string; title?: string }>();

   const filter = parseCategoryFilter(getFirstParam(params.filter));
   const value = getFirstParam(params.value);
   const customTitle = getFirstParam(params.title);

   const {
      results: recipes,
      status: recipePaginationStatus,
      loadMore: loadMoreRecipes,
   } = usePaginatedQuery(
      api.recipes.listUserRecipesByCategoryPaginated.listUserRecipesByCategoryPaginated,
      userStatus === "ready" && userId
         ? {
              filter,
              value,
           }
         : "skip",
      { initialNumItems: 16 },
   );

   const floatOne = useSharedValue(0);
   const floatTwo = useSharedValue(0);

   useEffect(() => {
      floatOne.value = withRepeat(
         withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
         -1,
         true,
      );
      floatTwo.value = withRepeat(
         withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
         -1,
         true,
      );
   }, [floatOne, floatTwo]);

   const dotStyleOne = useAnimatedStyle(() => ({
      transform: [{ translateY: floatOne.value * 10 }],
      opacity: 0.2 + floatOne.value * 0.1,
   }));

   const dotStyleTwo = useAnimatedStyle(() => ({
      transform: [{ translateY: floatTwo.value * -15 }],
      opacity: 0.15 + floatTwo.value * 0.1,
   }));

   const isRecipesInitialLoading = recipePaginationStatus === "LoadingFirstPage";
   const isRecipesLoadingMore = recipePaginationStatus === "LoadingMore";
   const canLoadMoreRecipes = recipePaginationStatus === "CanLoadMore";

   const isLoading =
      userStatus === "loading" ||
      (userStatus === "ready" && isRecipesInitialLoading);
   const isError = userStatus === "error";
   const isCuisineCategory = filter === "cuisine";
   const cuisineMeta = isCuisineCategory ? getCuisineCountryMeta(value) : null;
   const cuisineTitleLabel = customTitle ?? getCuisineDisplayName(value);

   const title = isCuisineCategory
      ? `${cuisineTitleLabel} Cuisine`
      : (customTitle ?? getCategoryTitle(filter, value));

   const handleLoadMoreRecipes = useCallback(() => {
      if (canLoadMoreRecipes) {
         loadMoreRecipes(16);
      }
   }, [canLoadMoreRecipes, loadMoreRecipes]);

   const renderRecipeItem = useCallback(
      ({ item }: { item: Doc<"recipes"> }) => (
         <RecipeCard
            recipe={item}
            onPress={() =>
               router.push({
                  pathname: "/recipe/[id]",
                  params: { id: item._id },
               })
            }
         />
      ),
      [router],
   );

   return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
         <Stack.Screen options={{ headerShown: false }} />
         <View style={styles.sceneBackground} />

         {/* Decorative Scene Elements */}
         <Animated.View style={[styles.dot, styles.dotOne, dotStyleOne]} />
         <Animated.View style={[styles.dot, styles.dotTwo, dotStyleTwo]} />
         <Animated.View style={[styles.dot, styles.dotThree, dotStyleOne]} />

         <View style={styles.header}>
            <ChunkyBackButton onPress={() => router.back()} />
            <View style={styles.titleWrap}>
               {isCuisineCategory ? (
                  <CuisineFlagIcon countryCode={cuisineMeta?.countryCode} size={22} />
               ) : null}
               <Text style={styles.title} numberOfLines={1}>
                  {title}
               </Text>
            </View>
            <View style={{ width: 90 }} />
         </View>

         {isLoading ? (
            <View style={styles.loadingState}>
               <LoadingSpinner messages={["Loading recipes..."]} />
            </View>
         ) : isError ? (
            <View style={styles.errorState}>
               <Text style={styles.errorTitle}>Unable to load recipes</Text>
               <Text style={styles.errorText}>{userErrorMessage ?? "Please try again."}</Text>
               <Button
                  title="Retry"
                  onPress={retry}
                  variant="secondary"
                  color={colors.coral}
                  style={styles.errorCta}
               />
            </View>
         ) : recipes.length === 0 ? (
            <View style={styles.emptyState}>
               <Text style={styles.emptyText}>No recipes in this category yet.</Text>
            </View>
         ) : (
            <FlatList
               key="category-recipe-list"
               data={recipes}
               keyExtractor={item => String(item._id)}
               numColumns={1}
               initialNumToRender={8}
               maxToRenderPerBatch={8}
               windowSize={7}
               removeClippedSubviews
               contentContainerStyle={styles.list}
               onEndReachedThreshold={0.45}
               onEndReached={handleLoadMoreRecipes}
               renderItem={renderRecipeItem}
               ListFooterComponent={
                  isRecipesLoadingMore ? (
                     <View style={styles.paginationLoader}>
                        <ActivityIndicator size="small" color={colors.primary} />
                     </View>
                  ) : null
               }
            />
         )}
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      backgroundColor: "#FFFAF5",
   },
   sceneBackground: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "#FFFAF5",
   },
   header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      zIndex: 100,
   },
   titleWrap: {
      maxWidth: "62%",
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
   },
   title: {
      ...typography.h2,
      fontSize: 26,
      color: colors.textPrimary,
      textAlign: "center",
      letterSpacing: -0.5,
   },
   backButtonWrapper: {
      width: 90,
      height: 44,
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
   dot: {
      position: "absolute",
      borderRadius: 999,
   },
   dotOne: {
      width: 10,
      height: 10,
      backgroundColor: colors.gold,
      opacity: 0.2,
      top: 100,
      right: 30,
   },
   dotTwo: {
      width: 7,
      height: 7,
      backgroundColor: colors.primary,
      opacity: 0.15,
      top: 160,
      left: 20,
   },
   dotThree: {
      width: 8,
      height: 8,
      backgroundColor: colors.secondary,
      opacity: 0.2,
      top: 120,
      right: 70,
   },
   loadingState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
   },
   errorState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xxl,
      gap: spacing.sm,
   },
   errorTitle: {
      ...typography.h3,
      color: colors.textPrimary,
      textAlign: "center",
   },
   errorText: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: "center",
   },
   errorCta: {
      marginTop: spacing.sm,
   },
   emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xxl,
   },
   emptyText: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: "center",
   },
   list: {
      paddingHorizontal: spacing.xl,
      paddingBottom: spacing.xxl,
   },
   paginationLoader: {
      paddingVertical: spacing.md,
      alignItems: "center",
      justifyContent: "center",
   },
});
