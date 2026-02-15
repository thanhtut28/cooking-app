import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";
import Svg, { Path } from "react-native-svg";

import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { colors } from "@/constants/colors";
import { borderRadius, spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function PlusIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 5v14M5 12h14"
        stroke={colors.textInverse}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function BookIcon() {
  return (
    <Svg width={80} height={80} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
        stroke={colors.coral}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={0.5}
      />
      <Path
        d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
        stroke={colors.coral}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={0.5}
      />
    </Svg>
  );
}

function FAB({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={() => {
        if (Platform.OS === "ios") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        onPress();
      }}
      onPressIn={() => {
        scale.value = withTiming(0.95, { duration: 60 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 100 });
      }}
      style={[styles.fab, animatedStyle]}
    >
      <PlusIcon />
    </AnimatedPressable>
  );
}

function EmptyState({ onImport }: { onImport: () => void }) {
  return (
    <View style={styles.emptyState}>
      <BookIcon />
      <Text style={styles.emptyText}>
        Your cookbook is empty! Import your first recipe to get started.
      </Text>
      <Button title="Import a Recipe" onPress={onImport} />
    </View>
  );
}

export default function CookbookScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const userId = useDevUser();

  const recipes = useQuery(
    api.recipes.listUserRecipes.listUserRecipes,
    userId ? { userId } : "skip"
  );

  function navigateToImport() {
    router.push("/recipe/import");
  }

  function navigateToRecipe(recipe: Doc<"recipes">) {
    router.push({ pathname: "/recipe/[id]", params: { id: recipe._id } });
  }

  const isEmpty = recipes !== undefined && recipes.length === 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cookbook</Text>
        {recipes && recipes.length > 0 && (
          <Badge label={`${recipes.length} recipes`} variant="imported" />
        )}
      </View>

      {isEmpty ? (
        <EmptyState onImport={navigateToImport} />
      ) : (
        <FlatList
          data={recipes ?? []}
          keyExtractor={(item) => item._id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.gridRow}
          renderItem={({ item }) => (
            <RecipeCard
              recipe={item}
              onPress={() => navigateToRecipe(item)}
            />
          )}
        />
      )}

      {!isEmpty && (
        <View style={[styles.fabContainer, { bottom: insets.bottom + spacing.lg }]}>
          <FAB onPress={navigateToImport} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  headerTitle: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: spacing.lg,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
  },
  grid: {
    padding: spacing.md,
  },
  gridRow: {
    gap: spacing.md,
  },
  fabContainer: {
    position: "absolute",
    right: spacing.xl,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.coral,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 3,
    borderBottomColor: colors.coralDark,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
});
