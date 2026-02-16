import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { useAction, useMutation } from "convex/react";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TextInput } from "@/components/ui/text-input";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { IngredientIcon } from "@/components/ingredient/ingredient-icon";
import { QuantityLabel } from "@/components/ingredient/quantity-label";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { isValidUrl } from "@/lib/utils/validate-url";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface ParsedRecipeIngredient {
  name: string;
  quantity: string;
  unit?: string;
  normalizedName?: string;
  iconKey?: string;
  section?: "produce" | "dairy" | "meat" | "pantry" | "frozen" | "bakery" | "other";
  classificationConfidence?: number;
  classificationSource?: "exact" | "alias" | "token" | "fallback";
}

interface ParsedRecipe {
  title: string;
  description: string;
  ingredients: ParsedRecipeIngredient[];
  steps: { instruction: string; durationSeconds?: number }[];
  cookTimeMinutes: number;
  servings: number;
  difficulty: "easy" | "medium" | "hard";
  cuisineType?: string;
  imageUrl?: string;
  sourceUrl: string;
}

type ScreenState = "input" | "loading" | "error" | "preview";

function LinkIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
        stroke={colors.textSecondary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
        stroke={colors.textSecondary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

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

const LOADING_MESSAGES = [
  "Scanning the recipe...",
  "Reading ingredients...",
  "Organizing the steps...",
  "Almost there!",
];

export default function ImportRecipeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { status: userStatus, userId } = useDevUser();

  const importFromUrl = useAction(api.recipes.importFromUrl.importFromUrl);
  const saveRecipe = useMutation(api.recipes.saveRecipe.saveRecipe);

  const [url, setUrl] = useState("");
  const [screenState, setScreenState] = useState<ScreenState>("input");
  const [parsedRecipe, setParsedRecipe] = useState<ParsedRecipe | null>(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const canImport = isValidUrl(url);

  async function handleImport() {
    const trimmedUrl = url.trim();
    if (!isValidUrl(trimmedUrl)) {
      return;
    }

    setScreenState("loading");
    try {
      const recipe = await importFromUrl({ url: trimmedUrl });
      setParsedRecipe(recipe);
      setEditedTitle(recipe.title);
      setScreenState("preview");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setScreenState("error");
    }
  }

  async function handleSave(startCooking = false) {
    if (!parsedRecipe) {
      return;
    }

    if (userStatus !== "ready" || !userId) {
      setErrorMessage(
        userStatus === "error"
          ? "Unable to set up your user. Please try again."
          : "User setup is still loading. Please try again."
      );
      setScreenState("error");
      return;
    }
    setSaving(true);
    try {
      const recipeId = await saveRecipe({
        title: editedTitle || parsedRecipe.title,
        description: parsedRecipe.description || undefined,
        ingredients: parsedRecipe.ingredients,
        steps: parsedRecipe.steps,
        cookTimeMinutes: parsedRecipe.cookTimeMinutes,
        servings: parsedRecipe.servings,
        difficulty: parsedRecipe.difficulty,
        cuisineType: parsedRecipe.cuisineType,
        imageUrl: parsedRecipe.imageUrl,
        sourceUrl: parsedRecipe.sourceUrl,
      });
      router.replace({
        pathname: "/recipe/[id]",
        params: {
          id: recipeId,
          ...(startCooking ? { startCooking: "true" } : {}),
        },
      });
    } catch {
      setErrorMessage("Failed to save recipe. Please try again.");
      setScreenState("error");
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setScreenState("input");
    setErrorMessage("");
    setParsedRecipe(null);
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.bgAccent} />
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Import Recipe</Text>
            <Text style={styles.headerSubtitle}>Paste any recipe page URL</Text>
          </View>
          <View style={styles.backButton} />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {screenState === "input" && (
            <View style={styles.inputSection}>
              <TextInput
                value={url}
                onChangeText={setUrl}
                placeholder="Paste a recipe URL..."
                autoFocus
                icon={<LinkIcon />}
              />
              <Text style={styles.helperText}>
                Works with most recipe websites
              </Text>
              <Button
                title="Import Recipe"
                onPress={handleImport}
                disabled={!canImport}
                style={styles.importButton}
              />
            </View>
          )}

          {screenState === "loading" && (
            <LoadingSpinner messages={LOADING_MESSAGES} />
          )}

          {screenState === "error" && (
            <Animated.View entering={FadeIn.duration(200)}>
              <Card style={styles.errorCard}>
                <Text style={styles.errorText}>
                  {errorMessage ||
                    "Hmm, I couldn't find a recipe there. Double-check the URL?"}
                </Text>
              </Card>
              <Button
                title="Try Again"
                onPress={handleReset}
                variant="secondary"
                color={colors.coral}
                style={styles.retryButton}
              />
            </Animated.View>
          )}

          {screenState === "preview" && parsedRecipe && (
            <Animated.View entering={SlideInDown.duration(200).springify()}>
              <Card style={styles.previewCard}>
                <TextInput
                  value={editedTitle}
                  onChangeText={setEditedTitle}
                  placeholder="Recipe title"
                />
                <View style={styles.previewMeta}>
                  <Badge
                    label="Imported"
                    variant="imported"
                  />
                  <Badge
                    label={parsedRecipe.difficulty}
                    variant={parsedRecipe.difficulty}
                  />
                </View>
                <View style={styles.previewStats}>
                  <Text style={styles.statText}>
                    {parsedRecipe.ingredients.length} ingredients
                  </Text>
                  <Text style={styles.statDot}>&middot;</Text>
                  <Text style={styles.statText}>
                    {parsedRecipe.steps.length} steps
                  </Text>
                  <Text style={styles.statDot}>&middot;</Text>
                  <Text style={styles.statText}>
                    {parsedRecipe.cookTimeMinutes} min
                  </Text>
                </View>

                <View style={styles.previewIngredientList}>
                  <Text style={styles.previewSectionTitle}>Detected ingredients</Text>
                  {parsedRecipe.ingredients.slice(0, 8).map((ingredient, index) => {
                    const quantityLabel = [ingredient.quantity, ingredient.unit]
                      .filter(Boolean)
                      .join(" ");
                    const shouldShowEstimate =
                      ingredient.classificationConfidence !== undefined &&
                      ingredient.classificationConfidence < 0.55;

                    return (
                      <View key={`${ingredient.name}-${index}`} style={styles.previewIngredientRow}>
                        <IngredientIcon
                          iconKey={ingredient.iconKey}
                          ingredientName={ingredient.name}
                          size={18}
                        />
                        <QuantityLabel
                          quantityUnitLabel={quantityLabel}
                          ingredientName={ingredient.name}
                          textStyle={styles.previewIngredientText}
                          fractionTextStyle={styles.previewIngredientFractionText}
                          numberOfLines={1}
                        />
                        {shouldShowEstimate ? (
                          <Text style={styles.estimateTag}>Est.</Text>
                        ) : null}
                      </View>
                    );
                  })}
                  {parsedRecipe.ingredients.length > 8 ? (
                    <Text style={styles.moreIngredientsText}>
                      +{parsedRecipe.ingredients.length - 8} more ingredients
                    </Text>
                  ) : null}
                </View>
              </Card>

              <View style={styles.ctaSection}>
                <Button
                  title="Save to Cookbook"
                  onPress={() => handleSave(false)}
                  loading={saving}
                  disabled={userStatus !== "ready"}
                />
                <Button
                  title="Cook Now"
                  onPress={() => handleSave(true)}
                  variant="secondary"
                  color={colors.coral}
                  disabled={saving || userStatus !== "ready"}
                />
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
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
  bgAccent: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -120,
    right: -70,
    backgroundColor: `${colors.blue}12`,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    alignItems: "center",
    gap: spacing.xxs,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  inputSection: {
    gap: spacing.md,
  },
  helperText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  importButton: {
    marginTop: spacing.sm,
  },
  errorCard: {
    backgroundColor: colors.errorLight,
    borderColor: colors.error,
  },
  errorText: {
    ...typography.body,
    color: colors.error,
  },
  retryButton: {
    marginTop: spacing.lg,
  },
  previewCard: {
    gap: spacing.lg,
  },
  previewMeta: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  previewStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  statText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statDot: {
    ...typography.caption,
    color: colors.border,
  },
  previewIngredientList: {
    gap: spacing.sm,
  },
  previewSectionTitle: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  previewIngredientRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  previewIngredientText: {
    ...typography.caption,
    color: colors.textPrimary,
    flex: 1,
  },
  previewIngredientFractionText: {
    fontSize: 10,
    lineHeight: 14,
  },
  estimateTag: {
    ...typography.label,
    color: colors.textSecondary,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 6,
  },
  moreIngredientsText: {
    ...typography.label,
    color: colors.textSecondary,
    marginLeft: 28,
  },
  ctaSection: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});
