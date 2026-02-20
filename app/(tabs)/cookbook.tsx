import { useIsFocused } from "@react-navigation/native";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Image, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, {
   Easing,
   FadeIn,
   cancelAnimation,
   useAnimatedStyle,
   useSharedValue,
   withDelay,
   withRepeat,
   withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryCard } from "@/components/cookbook/category-card";
import { CookbookBottomSheet } from "@/components/cookbook/cookbook-bottom-sheet";
import {
   AllRecipesIcon,
   CollectionIcon,
   QuickMealIcon,
} from "@/components/cookbook/cookbook-icons";
import {
   CookbookPaginationFooter,
   CookbookStatePanel,
} from "@/components/cookbook/cookbook-state-panel";
import { CookbookStationaryHeader } from "@/components/cookbook/cookbook-stationary-header";
import { ChunkyButton } from "@/components/ui/chunky";
import { CuisineFlagIcon } from "@/components/ui/cuisine-flag-icon";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { useOfflineSync } from "@/lib/offline/offline-sync-context";
import { getCookbooksWithCounts } from "@/lib/offline/snapshot-selectors";
import {
   buildSmartCategories,
   buildUserCookbookCategories,
   type SmartCategory,
   type SmartCategoryFilter,
   type UserCookbookCategory,
} from "@/lib/utils/cookbook-categories";

function renderCategoryIcon(category: SmartCategory) {
   switch (category.icon) {
      case "all":
         return <AllRecipesIcon size={28} color={category.color} />;
      case "quick":
         return <QuickMealIcon size={28} color={category.color} />;
      case "cuisine":
         return <CuisineFlagIcon countryCode={category.cuisineCountryCode} size={28} />;
   }
}

export default function CookbookScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const isFocused = useIsFocused();
   const { status: userStatus, userId, errorMessage: userErrorMessage, retry } = useDevUser();
   const { enqueueOperation, isOnline, snapshot } = useOfflineSync();
   const bannerFloatY = useSharedValue(0);
   const bannerPulse = useSharedValue(1);
   const createCookbook = useMutation(api.cookbooks.createCookbook.createCookbook);
   const [isCreateCookbookSheetOpen, setIsCreateCookbookSheetOpen] = useState(false);
   const [newCookbookTitle, setNewCookbookTitle] = useState("");
   const [isCreatingCookbook, setIsCreatingCookbook] = useState(false);

   useEffect(() => {
      if (!isFocused) {
         cancelAnimation(bannerFloatY);
         cancelAnimation(bannerPulse);
         bannerFloatY.value = 0;
         bannerPulse.value = 1;
         return;
      }

      bannerFloatY.value = withDelay(
         360,
         withRepeat(
            withTiming(-2, {
               duration: 2100,
               easing: Easing.inOut(Easing.quad),
            }),
            -1,
            true,
         ),
      );

      bannerPulse.value = withDelay(
         360,
         withRepeat(
            withTiming(0.98, {
               duration: 2400,
               easing: Easing.inOut(Easing.quad),
            }),
            -1,
            true,
         ),
      );

      return () => {
         cancelAnimation(bannerFloatY);
         cancelAnimation(bannerPulse);
      };
   }, [bannerFloatY, bannerPulse, isFocused]);

   const bannerAmbientStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: bannerFloatY.value }],
      opacity: bannerPulse.value,
   }));

   const recipes = useQuery(
      api.recipes.listUserRecipes.listUserRecipes,
      userStatus === "ready" && userId && isOnline ? {} : "skip",
   );

   const {
      results: cookbookResults,
      status: cookbookPaginationStatus,
      loadMore: loadMoreCookbooks,
   } = usePaginatedQuery(
      api.cookbooks.listUserCookbooksPaginated.listUserCookbooksPaginated,
      userStatus === "ready" && userId && isOnline ? {} : "skip",
      { initialNumItems: 12 },
   );

   const recipesSource = useMemo(() => {
      if (recipes !== undefined) {
         return recipes;
      }

      return snapshot?.recipes ?? [];
   }, [recipes, snapshot?.recipes]);
   const cookbookSummaries = useMemo(() => {
      if (!isOnline) {
         return getCookbooksWithCounts(snapshot);
      }

      if (cookbookPaginationStatus === "LoadingFirstPage" && snapshot) {
         return getCookbooksWithCounts(snapshot);
      }

      return cookbookResults;
   }, [cookbookPaginationStatus, cookbookResults, isOnline, snapshot]);

   const smartCategories = useMemo(() => buildSmartCategories(recipesSource), [recipesSource]);
   const userCookbooks = useMemo(
      () => buildUserCookbookCategories(cookbookSummaries),
      [cookbookSummaries],
   );

   const isCookbooksInitialLoading = cookbookPaginationStatus === "LoadingFirstPage";
   const isCookbooksLoadingMore = cookbookPaginationStatus === "LoadingMore";
   const canLoadMoreCookbooks = cookbookPaginationStatus === "CanLoadMore";

   const hasSnapshotData = Boolean(snapshot);
   const isLoading =
      userStatus === "loading" ||
      (userStatus === "ready" &&
         isOnline &&
         !hasSnapshotData &&
         (recipes === undefined || isCookbooksInitialLoading));
   const isError =
      userStatus === "error" || (userStatus === "ready" && !isOnline && !hasSnapshotData);
   const isReady =
      userStatus === "ready" &&
      (recipes !== undefined || hasSnapshotData) &&
      (!isOnline || !isCookbooksInitialLoading || hasSnapshotData);
   const isEmpty = isReady && recipesSource.length === 0;

   function navigateToImport() {
      router.push("/recipe/import");
   }

   const openCreateCookbookSheet = useCallback(() => {
      setIsCreateCookbookSheetOpen(true);
   }, []);

   const closeCreateCookbookSheet = useCallback(() => {
      setIsCreateCookbookSheetOpen(false);
   }, []);

   const handleCreateCookbook = useCallback(async () => {
      const name = newCookbookTitle.trim();
      if (!name || isCreatingCookbook) {
         return;
      }

      setIsCreatingCookbook(true);
      try {
         const clientUpdatedAt = Date.now();
         if (!isOnline) {
            await enqueueOperation({
               type: "createCookbook",
               dedupeKey: `createCookbook:${name.toLowerCase()}`,
               payload: {
                  name,
                  clientUpdatedAt,
               },
            });
            Alert.alert(
               "Saved offline",
               "Cookbook creation is queued and will sync once you're back online.",
            );
         } else {
            await createCookbook({ name, clientUpdatedAt });
         }
         setNewCookbookTitle("");
         setIsCreateCookbookSheetOpen(false);
      } catch (error) {
         Alert.alert(
            "Unable to create cookbook",
            error instanceof Error ? error.message : "Please try again.",
         );
      } finally {
         setIsCreatingCookbook(false);
      }
   }, [createCookbook, enqueueOperation, isCreatingCookbook, isOnline, newCookbookTitle]);

   const navigateToCategory = useCallback(
      (filter: SmartCategoryFilter | "cookbook", value?: string, title?: string) => {
         const params: Record<string, string> = { filter };
         if (value) {
            params.value = value;
         }
         if (title) {
            params.title = title;
         }

         router.push({ pathname: "/cookbook/category", params });
      },
      [router],
   );

   const handleLoadMoreCookbooks = useCallback(() => {
      if (canLoadMoreCookbooks) {
         loadMoreCookbooks(12);
      }
   }, [canLoadMoreCookbooks, loadMoreCookbooks]);

   const renderCookbookItem = useCallback(
      ({ item, index }: { item: UserCookbookCategory; index: number }) => {
         return (
            <CategoryCard
               label={item.name}
               subtitle={`${item.count} ${item.count === 1 ? "recipe" : "recipes"}`}
               icon={<CollectionIcon size={28} color={item.color} />}
               recipeCount={item.count}
               color={item.color}
               colorDark={item.colorDark}
               onPress={() => navigateToCategory("cookbook", String(item.id), item.name)}
               enterDelay={80 + (smartCategories.length + index) * 60}
            />
         );
      },
      [navigateToCategory, smartCategories.length],
   );

   return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
         <View style={styles.warmBackground} />

         <View style={[styles.dot, styles.dotOne]} />
         <View style={[styles.dot, styles.dotTwo]} />
         <View style={[styles.dot, styles.dotThree]} />

         <Animated.View
            entering={FadeIn.duration(280).easing(Easing.out(Easing.cubic))}
            style={[styles.header, bannerAmbientStyle]}
         >
            <Image
               source={require("@/images/mascots/cookbook-banner.png")}
               style={styles.bannerImage}
               resizeMode="contain"
            />
         </Animated.View>

         <View style={styles.contentSection}>
            {isLoading || isError || isEmpty ? (
               <CookbookStatePanel
                  mode={isLoading ? "loading" : isError ? "error" : "empty"}
                  errorMessage={userErrorMessage}
                  onImport={navigateToImport}
                  onRetry={retry}
               />
            ) : (
               <>
                  <CookbookStationaryHeader onCreateCookbook={openCreateCookbookSheet} />

                  <FlatList
                     data={userCookbooks}
                     keyExtractor={item => item.key}
                     renderItem={renderCookbookItem}
                     contentContainerStyle={styles.scrollContent}
                     showsVerticalScrollIndicator={false}
                     onEndReachedThreshold={0.45}
                     onEndReached={handleLoadMoreCookbooks}
                     ListHeaderComponent={
                        <>
                           <View style={styles.categoryList}>
                              {smartCategories.map((category, index) => (
                                 <CategoryCard
                                    key={category.key}
                                    label={category.label}
                                    subtitle={category.subtitle}
                                    icon={renderCategoryIcon(category)}
                                    recipeCount={category.count}
                                    color={category.color}
                                    colorDark={category.colorDark}
                                    onPress={() =>
                                       navigateToCategory(
                                          category.filter,
                                          category.value,
                                          category.label,
                                       )
                                    }
                                    enterDelay={80 + index * 60}
                                 />
                              ))}
                           </View>

                           {userCookbooks.length > 0 ? (
                              <Text style={[styles.sectionHeader, { marginTop: spacing.xl }]}>
                                 Cookbooks
                              </Text>
                           ) : null}
                        </>
                     }
                     ListFooterComponent={
                        <CookbookPaginationFooter isLoadingMore={isCookbooksLoadingMore} />
                     }
                  />
               </>
            )}
         </View>

         <CookbookBottomSheet
            visible={isCreateCookbookSheetOpen}
            onClose={closeCreateCookbookSheet}
         >
            <View style={styles.createCookbookSheetContent}>
               <TextInput
                  value={newCookbookTitle}
                  onChangeText={setNewCookbookTitle}
                  placeholder="Title"
                  autoFocus
                  style={styles.createCookbookInput}
                  placeholderTextColor={colors.textSecondary}
               />
               <ChunkyButton
                  title={isCreatingCookbook ? "Creating..." : "Create"}
                  onPress={() => {
                     void handleCreateCookbook();
                  }}
                  disabled={isCreatingCookbook || newCookbookTitle.trim().length === 0}
                  style={styles.createCookbookButton}
                  color={colors.primary}
                  ledgeColor={colors.primaryDark}
               />
            </View>
         </CookbookBottomSheet>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      backgroundColor: colors.background,
   },
   warmBackground: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "#FFFAF5",
   },

   dot: {
      position: "absolute",
      borderRadius: 999,
   },
   dotOne: {
      width: 10,
      height: 10,
      backgroundColor: colors.green,
      opacity: 0.4,
      top: 80,
      right: 40,
   },
   dotTwo: {
      width: 7,
      height: 7,
      backgroundColor: colors.gold,
      opacity: 0.35,
      top: 140,
      left: 30,
   },
   dotThree: {
      width: 8,
      height: 8,
      backgroundColor: colors.purple,
      opacity: 0.3,
      top: 100,
      right: 70,
   },

   header: {
      alignItems: "center",
      paddingTop: 0,
      paddingBottom: spacing.xs,
      gap: 2,
      marginTop: -spacing.lg,
   },
   bannerImage: {
      width: 180,
      height: 180,
   },
   contentSection: {
      flex: 1,
      backgroundColor: colors.background,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      marginTop: -20,
      overflow: "hidden",
   },
   scrollContent: {
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.sm,
   },
   sectionHeader: {
      ...typography.h3,
      color: colors.textPrimary,
      marginBottom: spacing.md,
   },
   categoryList: {
      gap: spacing.md,
   },
   createCookbookSheetContent: {
      gap: spacing.sm,
      paddingTop: spacing.xs,
   },
   createCookbookInput: {
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      color: colors.textPrimary,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      ...typography.body,
   },
   createCookbookButton: {
      height: 50,
   },
});
