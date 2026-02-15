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
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { isValidUrl } from "@/lib/utils/validate-url";
import { colors } from "@/constants/colors";
import { borderRadius, spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface ParsedRecipe {
  title: string;
  description: string;
  ingredients: { name: string; quantity: string; unit?: string }[];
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
  const userId = useDevUser();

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
    setScreenState("loading");
    try {
      const recipe = await importFromUrl({ url: url.trim() });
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
    if (!parsedRecipe || !userId) return;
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
        createdBy: userId,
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
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft />
          </Pressable>
          <Text style={styles.headerTitle}>Import Recipe</Text>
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
              </Card>

              <View style={styles.ctaSection}>
                <Button
                  title="Save to Cookbook"
                  onPress={() => handleSave(false)}
                  loading={saving}
                />
                <Button
                  title="Cook Now"
                  onPress={() => handleSave(true)}
                  variant="secondary"
                  color={colors.coral}
                  disabled={saving}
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
  headerTitle: {
    ...typography.h2,
    color: colors.textPrimary,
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
  ctaSection: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});
