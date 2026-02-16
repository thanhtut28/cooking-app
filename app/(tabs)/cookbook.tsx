import { useIsFocused } from "@react-navigation/native";
import { usePaginatedQuery, useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo } from "react";
import {
   ActivityIndicator,
   FlatList,
   Image,
   Platform,
   Pressable,
   StyleSheet,
   Text,
   View,
} from "react-native";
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
import Svg, { Path } from "react-native-svg";

import { CategoryCard } from "@/components/cookbook/category-card";
import {
   AllRecipesIcon,
   CollectionIcon,
   QuickMealIcon,
} from "@/components/cookbook/cookbook-icons";
import { Button } from "@/components/ui/button";
import { CuisineFlagIcon } from "@/components/ui/cuisine-flag-icon";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import {
   buildSmartCategories,
   buildUserCollections,
   type SmartCategory,
   type UserCollectionCategory,
} from "@/lib/utils/cookbook-categories";

function HeaderGlossOverlay() {
   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 40" preserveAspectRatio="none">
            <Path d="M0 0 Q 50 15 100 0 Z" fill="white" opacity={0.12} />
            <Path d="M0 0 L 100 0 L 100 2 L 0 2 Z" fill="white" opacity={0.2} />
            <Path d="M-20 40 L 10 40 L 40 0 L 10 0 Z" fill="white" opacity={0.1} />
         </Svg>
      </View>
   );
}

function HeaderAddButton({ onPress }: { onPress: () => void }) {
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
         style={styles.headerButtonWrapper}
      >
         <View style={styles.headerButtonLedge} />
         <Animated.View style={[styles.headerButtonBody, animatedStyle]}>
            <HeaderGlossOverlay />
            <View style={styles.headerButtonContent}>
               <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                  <Path d="M12 5v14M5 12h14" stroke="white" strokeWidth={4} strokeLinecap="round" />
               </Svg>
               <Text style={styles.headerButtonLabel}>NEW</Text>
            </View>
         </Animated.View>
      </Pressable>
   );
}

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

function EmptyCookbookButton({ onPress }: { onPress: () => void }) {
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
      <Pressable
         onPress={onPress}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         style={styles.emptyButtonWrapper}
      >
         <View style={styles.emptyButtonLedge} />
         <Animated.View style={[styles.emptyButtonBody, animatedStyle]}>
            <HeaderGlossOverlay />
            <View style={styles.emptyButtonContent}>
               <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path d="M12 5v14M5 12h14" stroke="white" strokeWidth={4} strokeLinecap="round" />
               </Svg>
               <Text style={styles.emptyButtonLabel}>Import a Recipe</Text>
            </View>
         </Animated.View>
      </Pressable>
   );
}

export default function CookbookScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const isFocused = useIsFocused();
   const { status: userStatus, userId, errorMessage: userErrorMessage, retry } = useDevUser();
   const bannerFloatY = useSharedValue(0);
   const bannerPulse = useSharedValue(1);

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
      userStatus === "ready" && userId ? {} : "skip",
   );

   const {
      results: cookbookResults,
      status: cookbookPaginationStatus,
      loadMore: loadMoreCookbooks,
   } = usePaginatedQuery(
      api.cookbooks.listUserCookbooksPaginated.listUserCookbooksPaginated,
      userStatus === "ready" && userId ? {} : "skip",
      { initialNumItems: 12 },
   );

   const smartCategories = useMemo(() => buildSmartCategories(recipes ?? []), [recipes]);

   const userCollections = useMemo(() => buildUserCollections(cookbookResults), [cookbookResults]);

   const isCookbooksInitialLoading = cookbookPaginationStatus === "LoadingFirstPage";
   const isCookbooksLoadingMore = cookbookPaginationStatus === "LoadingMore";
   const canLoadMoreCookbooks = cookbookPaginationStatus === "CanLoadMore";

   const isLoading =
      userStatus === "loading" ||
      (userStatus === "ready" && (recipes === undefined || isCookbooksInitialLoading));
   const isError = userStatus === "error";
   const isReady = userStatus === "ready" && recipes !== undefined && !isCookbooksInitialLoading;
   const isEmpty = isReady && recipes.length === 0;

   function navigateToImport() {
      router.push("/recipe/import");
   }

   const navigateToCategory = useCallback(
      (filter: string, value?: string, title?: string) => {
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

   const renderCollectionItem = useCallback(
      ({ item, index }: { item: UserCollectionCategory; index: number }) => {
         return (
            <CategoryCard
               label={item.name}
               subtitle={`${item.count} ${item.count === 1 ? "recipe" : "recipes"}`}
               icon={<CollectionIcon size={28} color={item.color} />}
               recipeCount={item.count}
               color={item.color}
               colorDark={item.colorDark}
               onPress={() => navigateToCategory("collection", String(item.id), item.name)}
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
            {isLoading ? (
               <View style={styles.loadingState}>
                  <LoadingSpinner messages={["Loading your cookbook..."]} />
               </View>
            ) : isError ? (
               <View style={styles.errorState}>
                  <Text style={styles.errorTitle}>Unable to load your cookbook</Text>
                  <Text style={styles.errorText}>{userErrorMessage ?? "Please try again."}</Text>
                  <Button
                     title="Retry"
                     onPress={retry}
                     variant="secondary"
                     color={colors.coral}
                     style={styles.errorCta}
                  />
               </View>
            ) : isEmpty ? (
               <View style={styles.emptyState}>
                  <View style={styles.emptyTextContainer}>
                     <Text style={styles.emptyTitle}>Your Cookbook is Empty</Text>
                     <Text style={styles.emptyDescription}>
                        Import your first recipe to start your culinary collection!
                     </Text>
                  </View>
                  <EmptyCookbookButton onPress={navigateToImport} />
               </View>
            ) : (
               <>
                  <View style={styles.stationaryHeader}>
                     <Text style={styles.stationaryTitle}>Cookbook</Text>
                     <HeaderAddButton onPress={navigateToImport} />
                  </View>

                  <FlatList
                     data={userCollections}
                     keyExtractor={item => item.key}
                     renderItem={renderCollectionItem}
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

                           {userCollections.length > 0 ? (
                              <Text style={[styles.sectionHeader, { marginTop: spacing.xl }]}>
                                 Collections
                              </Text>
                           ) : null}
                        </>
                     }
                     ListFooterComponent={
                        <>
                           {isCookbooksLoadingMore ? (
                              <View style={styles.paginationLoader}>
                                 <ActivityIndicator size="small" color={colors.primary} />
                              </View>
                           ) : null}
                           <View style={{ height: 80 }} />
                        </>
                     }
                  />
               </>
            )}
         </View>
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
   stationaryHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xl,
      paddingBottom: spacing.sm,
      backgroundColor: colors.background,
   },
   stationaryTitle: {
      ...typography.h2,
      fontSize: 32,
      color: colors.textPrimary,
   },
   headerButtonWrapper: {
      width: 86,
      height: 44,
   },
   headerButtonLedge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 38,
      borderRadius: 14,
      backgroundColor: colors.primaryDark,
   },
   headerButtonBody: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 38,
      borderRadius: 14,
      backgroundColor: colors.primary,
      overflow: "hidden",
      borderWidth: 1.5,
      borderColor: "rgba(255, 255, 255, 0.25)",
   },
   headerButtonContent: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
   },
   headerButtonLabel: {
      ...typography.bodyBold,
      color: "white",
      fontSize: 14,
      letterSpacing: 0.5,
   },
   sectionHeader: {
      ...typography.h3,
      color: colors.textPrimary,
      marginBottom: spacing.md,
   },
   paginationLoader: {
      paddingVertical: spacing.md,
      alignItems: "center",
      justifyContent: "center",
   },
   categoryList: {
      gap: spacing.md,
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
      paddingBottom: 60,
      gap: spacing.xl,
   },
   emptyTextContainer: {
      alignItems: "center",
      gap: spacing.xs,
   },
   emptyTitle: {
      ...typography.h3,
      color: colors.textPrimary,
      fontSize: 24,
      textAlign: "center",
   },
   emptyDescription: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: "center",
      opacity: 0.7,
      lineHeight: 20,
   },
   emptyButtonWrapper: {
      width: 200,
      height: 56,
   },
   emptyButtonLedge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 50,
      borderRadius: 16,
      backgroundColor: colors.primaryDark,
   },
   emptyButtonBody: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 50,
      borderRadius: 16,
      backgroundColor: colors.primary,
      overflow: "hidden",
      borderWidth: 1.5,
      borderColor: "rgba(255, 255, 255, 0.25)",
   },
   emptyButtonContent: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
   },
   emptyButtonLabel: {
      ...typography.bodyBold,
      color: "white",
      fontSize: 16,
      letterSpacing: -0.2,
   },
});
