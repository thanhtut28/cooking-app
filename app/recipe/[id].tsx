import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RecipeDetailScreenContainer } from "@/components/recipe/detail/recipe-detail-screen-container";
import type { Id } from "@/convex/_generated/dataModel";

export default function RecipeDetailRouteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = typeof id === "string" ? (id as Id<"recipes">) : null;

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleStartCooking = useCallback(
    (targetRecipeId: Id<"recipes">) => {
      router.push({
        pathname: "/cook/[id]",
        params: { id: targetRecipeId },
      });
    },
    [router],
  );

  return (
    <RecipeDetailScreenContainer
      recipeId={recipeId}
      insetsTop={insets.top}
      insetsBottom={insets.bottom}
      onBack={handleBack}
      onStartCooking={handleStartCooking}
    />
  );
}
