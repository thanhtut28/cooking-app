import { useCallback, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  SlideInUp,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useQuery } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { Platform } from "react-native";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { formatTime, formatSeconds } from "@/lib/utils/format-time";
import { colors } from "@/constants/colors";
import { borderRadius, spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

function ChevronLeft() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 18l-6-6 6-6"
        stroke={colors.textPrimary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ClockIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"
        stroke={colors.textSecondary}
        strokeWidth={2}
      />
      <Path
        d="M12 6v6l4 2"
        stroke={colors.textSecondary}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function ServingsIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 2l0 7c0 2.8 2.2 5 5 5h2v8M21 2v7c0 2.8-2.2 5-5 5h-2"
        stroke={colors.textSecondary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function FireIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2c.5 4-2 6-2 10a4 4 0 0 0 8 0c0-4-2.5-6-2-10M10 16a2 2 0 0 0 4 0c0-2-1-3-2-4-1 1-2 2-2 4z"
        stroke={colors.gold}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CheckCircle({ checked }: { checked: boolean }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.checkCircle,
        checked && styles.checkCircleChecked,
        animatedStyle,
      ]}
    >
      {checked && (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20 6L9 17l-5-5"
            stroke={colors.textInverse}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      )}
    </Animated.View>
  );
}

function IngredientRow({
  ingredient,
  checked,
  onToggle,
}: {
  ingredient: { name: string; quantity: string; unit?: string };
  checked: boolean;
  onToggle: () => void;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    scale.value = withSequence(
      withTiming(0.95, { duration: 50 }),
      withTiming(1.05, { duration: 100 }),
      withTiming(1, { duration: 80 })
    );
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onToggle();
  }, [onToggle, scale]);

  const quantityUnit = [ingredient.quantity, ingredient.unit]
    .filter(Boolean)
    .join(" ");

  return (
    <Animated.View style={animatedStyle}>
      <Pressable onPress={handlePress} style={styles.ingredientRow}>
        <CheckCircle checked={checked} />
        <Text
          style={[styles.ingredientText, checked && styles.ingredientChecked]}
        >
          {quantityUnit ? `${quantityUnit} ${ingredient.name}` : ingredient.name}
        </Text>
      </Pressable>
    </Animated.View>
  );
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

export default function RecipeDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const recipe = useQuery(api.recipes.getRecipe.getRecipe, {
    recipeId: id as Id<"recipes">,
  });

  const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(
    new Set()
  );

  function toggleIngredient(index: number) {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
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
          onPress={() => router.back()}
          variant="secondary"
          color={colors.coral}
        />
      </View>
    );
  }

  const sourceHost = recipe.sourceUrl
    ? new URL(recipe.sourceUrl).hostname.replace("www.", "")
    : null;

  const xpEstimate = Math.round(recipe.cookTimeMinutes * 3 + recipe.steps.length * 5);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
      >
        <Animated.View entering={FadeIn.duration(200)}>
          {recipe.imageUrl ? (
            <Image
              source={{ uri: recipe.imageUrl }}
              style={styles.heroImage}
              contentFit="cover"
            />
          ) : (
            <ImagePlaceholder />
          )}
        </Animated.View>

        <Pressable
          onPress={() => router.back()}
          style={[styles.backButtonOverlay, { top: insets.top + spacing.sm }]}
        >
          <ChevronLeft />
        </Pressable>

        <View style={styles.badgeOverlay}>
          <Badge
            label={recipe.source === "imported" ? "Imported" : "Manual"}
            variant={recipe.source === "imported" ? "imported" : "easy"}
          />
          <Badge label={recipe.difficulty} variant={recipe.difficulty} />
        </View>

        <Animated.View
          entering={SlideInUp.duration(300).springify().damping(20).stiffness(200)}
          style={styles.infoSheet}
        >
          <Text style={styles.title}>{recipe.title}</Text>

          <View style={styles.infoPills}>
            <View style={styles.pill}>
              <ClockIcon />
              <Text style={styles.pillText}>
                {formatTime(recipe.cookTimeMinutes)}
              </Text>
            </View>
            <View style={styles.pill}>
              <ServingsIcon />
              <Text style={styles.pillText}>
                {recipe.servings} servings
              </Text>
            </View>
            <View style={styles.pill}>
              <FireIcon />
              <Text style={styles.pillText}>{xpEstimate} XP</Text>
            </View>
          </View>

          {sourceHost && recipe.sourceUrl && (
            <Pressable
              onPress={() => Linking.openURL(recipe.sourceUrl!)}
            >
              <Text style={styles.sourceLink}>From {sourceHost}</Text>
            </Pressable>
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              <Badge
                label={`${recipe.ingredients.length} items`}
                variant="imported"
              />
            </View>
            {recipe.ingredients.map((ingredient, index) => (
              <IngredientRow
                key={index}
                ingredient={ingredient}
                checked={checkedIngredients.has(index)}
                onToggle={() => toggleIngredient(index)}
              />
            ))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Steps</Text>
              <Badge
                label={`${recipe.steps.length} steps`}
                variant="imported"
              />
            </View>
            {recipe.steps.map((step, index) => (
              <View key={index} style={styles.stepCard}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepInstruction}>
                    {step.instruction}
                  </Text>
                  {step.durationSeconds && (
                    <View style={styles.stepTimer}>
                      <ClockIcon size={12} />
                      <Text style={styles.stepTimerText}>
                        {formatSeconds(step.durationSeconds)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button
          title="Start Cooking"
          onPress={() => {
            // Phase 2: wire to Zero-Touch mode
          }}
          color={colors.coral}
        />
        <Pressable style={styles.groceryLink}>
          <Text style={styles.groceryLinkText}>Add to Grocery List</Text>
        </Pressable>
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
    height: 280,
  },
  imagePlaceholder: {
    width: "100%",
    height: 280,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonOverlay: {
    position: "absolute",
    left: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeOverlay: {
    position: "absolute",
    top: 240,
    left: spacing.xl,
    flexDirection: "row",
    gap: spacing.sm,
  },
  infoSheet: {
    marginTop: -spacing.lg,
    backgroundColor: colors.background,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  infoPills: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  pillText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sourceLink: {
    ...typography.caption,
    color: colors.blue,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleChecked: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  ingredientText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  ingredientChecked: {
    textDecorationLine: "line-through",
    opacity: 0.5,
  },
  stepCard: {
    flexDirection: "row",
    gap: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.coral,
    paddingLeft: spacing.md,
    paddingVertical: spacing.sm,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.coral,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  stepNumberText: {
    ...typography.label,
    color: colors.textInverse,
    fontWeight: "700",
  },
  stepContent: {
    flex: 1,
    gap: spacing.xs,
  },
  stepInstruction: {
    ...typography.body,
    color: colors.textPrimary,
  },
  stepTimer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  stepTimerText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
    gap: spacing.sm,
    alignItems: "center",
  },
  groceryLink: {
    paddingVertical: spacing.sm,
  },
  groceryLinkText: {
    ...typography.caption,
    color: colors.blue,
  },
  errorText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
