import { usePaginatedQuery } from "convex/react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import Animated, {
   Easing,
   useAnimatedStyle,
   useSharedValue,
   withRepeat,
   withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RecipeCard } from "@/components/recipe/recipe-card";
import { Button } from "@/components/ui/button";
import { ChunkyBackButton } from "@/components/ui/chunky";
import { CuisineFlagIcon } from "@/components/ui/cuisine-flag-icon";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import { listCookbookRecipesFromSnapshot } from "@/lib/offline/snapshot-selectors";
import {
   getCookbookScreenTitle,
   getFirstParam,
   parseCookbookFilter,
} from "@/lib/utils/cookbook-screen";
import {
   getCuisineCountryMeta,
   getCuisineDisplayName,
   normalizeCuisine,
} from "@/lib/utils/cuisine-country";

export default function CookbookFilterScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const { status: userStatus, userId, errorMessage: userErrorMessage, retry } = useDevUser();
   const { isOnline, snapshot } = useOfflineSync();
   const params = useLocalSearchParams<{ filter?: string; value?: string; title?: string }>();

   const filter = parseCookbookFilter(getFirstParam(params.filter));
   const value = getFirstParam(params.value);
   const customTitle = getFirstParam(params.title);
   const isCookbookFilter = filter === "cookbook";
   const cookbookId = isCookbookFilter && value ? (value as Id<"cookbooks">) : null;

   const {
      results: recipes,
      status: recipePaginationStatus,
      loadMore: loadMoreRecipes,
   } = usePaginatedQuery(
      api.recipes.listUserRecipesPaginated.listUserRecipesPaginated,
      userStatus === "ready" && userId && !isCookbookFilter && isOnline
         ? {
              filter,
              value,
           }
         : "skip",
      { initialNumItems: 16 },
   );
   const {
      results: cookbookRecipes,
      status: cookbookRecipePaginationStatus,
      loadMore: loadMoreCookbookRecipes,
   } = usePaginatedQuery(
      api.cookbooks.listCookbookRecipesPaginated.listCookbookRecipesPaginated,
      userStatus === "ready" && userId && cookbookId && isOnline ? { cookbookId } : "skip",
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
   const isCookbookRecipesInitialLoading = cookbookRecipePaginationStatus === "LoadingFirstPage";
   const isCookbookRecipesLoadingMore = cookbookRecipePaginationStatus === "LoadingMore";
   const canLoadMoreCookbookRecipes = cookbookRecipePaginationStatus === "CanLoadMore";
   const hasSnapshotData = Boolean(snapshot);

   const offlineFilteredRecipes = useMemo(() => {
      if (!snapshot) {
         return [];
      }

      if (isCookbookFilter && cookbookId) {
         return listCookbookRecipesFromSnapshot(snapshot, cookbookId);
      }

      const allRecipes = snapshot.recipes;
      switch (filter) {
         case "all":
            return allRecipes;
         case "quick":
            return allRecipes.filter((recipe) => recipe.cookTimeMinutes <= 30);
         case "difficulty":
            return allRecipes.filter((recipe) => recipe.difficulty === value);
         case "cuisine": {
            const targetCuisine = normalizeCuisine(value);
            if (!targetCuisine) {
               return [];
            }
            return allRecipes.filter(
               (recipe) => normalizeCuisine(recipe.cuisineType) === targetCuisine,
            );
         }
         default:
            return [];
      }
   }, [cookbookId, filter, isCookbookFilter, snapshot, value]);

   const onlineData = isCookbookFilter ? cookbookRecipes : recipes;
   const useOfflineData =
      !isOnline || (isCookbookFilter ? isCookbookRecipesInitialLoading : isRecipesInitialLoading);
   const data = useMemo(
      () => (useOfflineData ? offlineFilteredRecipes : onlineData),
      [offlineFilteredRecipes, onlineData, useOfflineData],
   );

   const isLoading =
      userStatus === "loading" ||
      (userStatus === "ready" &&
         isOnline &&
         !hasSnapshotData &&
         (isCookbookFilter ? isCookbookRecipesInitialLoading : isRecipesInitialLoading));
   const isError =
      userStatus === "error" || (userStatus === "ready" && !isOnline && !hasSnapshotData);
   const isCuisineCategory = filter === "cuisine";
   const cuisineMeta = isCuisineCategory ? getCuisineCountryMeta(value) : null;
   const cuisineTitleLabel = customTitle ?? getCuisineDisplayName(value);

   const title = isCuisineCategory
      ? `${cuisineTitleLabel} Cuisine`
      : (customTitle ?? getCookbookScreenTitle(filter, value));

   const handleLoadMore = useCallback(() => {
      if (!isOnline) {
         return;
      }

      if (isCookbookFilter) {
         if (canLoadMoreCookbookRecipes) {
            loadMoreCookbookRecipes(16);
         }
         return;
      }

      if (canLoadMoreRecipes) {
         loadMoreRecipes(16);
      }
   }, [
      canLoadMoreCookbookRecipes,
      canLoadMoreRecipes,
      isCookbookFilter,
      isOnline,
      loadMoreCookbookRecipes,
      loadMoreRecipes,
   ]);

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

         <Animated.View style={[styles.dot, styles.dotOne, dotStyleOne]} />
         <Animated.View style={[styles.dot, styles.dotTwo, dotStyleTwo]} />
         <Animated.View style={[styles.dot, styles.dotThree, dotStyleOne]} />

         <View style={styles.header}>
            <ChunkyBackButton onPress={() => router.back()} style={styles.backButtonWrapper} />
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
         ) : data.length === 0 ? (
            <View style={styles.emptyState}>
               <Text style={styles.emptyText}>
                  {isCookbookFilter
                     ? "No recipes in this cookbook yet."
                     : "No recipes match this filter yet."}
               </Text>
            </View>
         ) : (
            <FlatList
               key="cookbook-recipe-list"
               data={data}
               keyExtractor={item => String(item._id)}
               numColumns={1}
               initialNumToRender={8}
               maxToRenderPerBatch={8}
               windowSize={7}
               removeClippedSubviews
               contentContainerStyle={styles.list}
               onEndReachedThreshold={0.45}
               onEndReached={handleLoadMore}
               renderItem={renderRecipeItem}
               ListFooterComponent={
                  isCookbookFilter ? (
                     isCookbookRecipesLoadingMore ? (
                        <View style={styles.paginationLoader}>
                           <ActivityIndicator size="small" color={colors.primary} />
                        </View>
                     ) : null
                  ) : isRecipesLoadingMore ? (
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
      height: 41,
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
      minWidth: 120,
   },
   emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
   },
   emptyText: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: "center",
   },
   list: {
      paddingHorizontal: spacing.xl,
      paddingBottom: spacing.xxxl,
      gap: spacing.md,
   },
   paginationLoader: {
      paddingVertical: spacing.lg,
      alignItems: "center",
      justifyContent: "center",
   },
});
