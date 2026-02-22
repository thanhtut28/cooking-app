import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { IngredientIcon } from "@/components/ingredient/ingredient-icon";
import { QuantityLabel } from "@/components/ingredient/quantity-label";
import type { ParsedRecipe } from "@/components/recipe/import/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextInput } from "@/components/ui/text-input";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Id } from "@/convex/_generated/dataModel";

interface ImportPreviewStateProps {
   editedTitle: string;
   onEditedTitleChange: (value: string) => void;
   onSave: (startCooking?: boolean) => void;
   parsedRecipe: ParsedRecipe;
   cookbooks: { _id: Id<"cookbooks">; name: string }[];
   selectedCookbookIds: Id<"cookbooks">[];
   saving: boolean;
   onToggleCookbook: (cookbookId: Id<"cookbooks">) => void;
   userReady: boolean;
}

function ImportPreviewStateComponent({
   editedTitle,
   onEditedTitleChange,
   onSave,
   parsedRecipe,
   cookbooks,
   selectedCookbookIds,
   saving,
   onToggleCookbook,
   userReady,
}: ImportPreviewStateProps) {
   return (
      <>
         <Card style={styles.previewCard}>
            <TextInput
               value={editedTitle}
               onChangeText={onEditedTitleChange}
               placeholder="Recipe title"
            />
            <View style={styles.previewMeta}>
               <Badge label="Imported" variant="imported" />
               <Badge label={parsedRecipe.difficulty} variant={parsedRecipe.difficulty} />
            </View>
            <View style={styles.previewStats}>
               <Text style={styles.statText}>{parsedRecipe.ingredients.length} ingredients</Text>
               <Text style={styles.statDot}>&middot;</Text>
               <Text style={styles.statText}>{parsedRecipe.steps.length} steps</Text>
               <Text style={styles.statDot}>&middot;</Text>
               <Text style={styles.statText}>{parsedRecipe.cookTimeMinutes} min</Text>
            </View>

            {parsedRecipe.enrichment ? (
               <View style={styles.enrichmentCard}>
                  <Text style={styles.enrichmentTitle}>
                     {parsedRecipe.enrichment.provider === "openai"
                        ? "AI narrative enrichment ready"
                        : "Narrative fallback applied"}
                  </Text>
                  {parsedRecipe.enrichment.model ? (
                     <Text style={styles.enrichmentMeta}>Model: {parsedRecipe.enrichment.model}</Text>
                  ) : null}
                  {parsedRecipe.enrichment.warnings.map((warning, index) => (
                     <Text key={`${warning}-${index}`} style={styles.enrichmentWarning}>
                        {warning}
                     </Text>
                  ))}
               </View>
            ) : null}

            <View style={styles.previewIngredientList}>
               <Text style={styles.previewSectionTitle}>Detected ingredients</Text>
               {parsedRecipe.ingredients.slice(0, 8).map((ingredient, index) => {
                  const quantityLabel = [ingredient.quantity, ingredient.unit].filter(Boolean).join(" ");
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
                        {shouldShowEstimate ? <Text style={styles.estimateTag}>Est.</Text> : null}
                     </View>
                  );
               })}
               {parsedRecipe.ingredients.length > 8 ? (
                  <Text style={styles.moreIngredientsText}>
                     +{parsedRecipe.ingredients.length - 8} more ingredients
                  </Text>
               ) : null}
            </View>

            <View style={styles.previewCategorySection}>
               <Text style={styles.previewSectionTitle}>Assign Cookbooks</Text>
               {cookbooks.length === 0 ? (
                  <Text style={styles.emptyCategoryText}>
                     No cookbooks yet. Create one from the Cookbook tab.
                  </Text>
               ) : (
                  <View style={styles.categoryChipWrap}>
                     {cookbooks.map(cookbook => {
                        const selected = selectedCookbookIds.some(id => id === cookbook._id);
                        return (
                           <Pressable
                              key={cookbook._id}
                              onPress={() => onToggleCookbook(cookbook._id)}
                           >
                              <Text style={[styles.categoryChip, selected && styles.categoryChipSelected]}>
                                 {cookbook.name}
                              </Text>
                           </Pressable>
                        );
                     })}
                  </View>
               )}
            </View>
         </Card>

         <View style={styles.ctaSection}>
            <Button
               title="Save to Cookbook"
               onPress={() => onSave(false)}
               loading={saving}
               disabled={!userReady}
            />
            <Button
               title="Cook Now"
               onPress={() => onSave(true)}
               variant="secondary"
               color={colors.coral}
               disabled={saving || !userReady}
            />
         </View>
      </>
   );
}

export const ImportPreviewState = memo(ImportPreviewStateComponent);

const styles = StyleSheet.create({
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
   enrichmentCard: {
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      padding: spacing.md,
      gap: spacing.xs,
   },
   enrichmentTitle: {
      ...typography.bodyBold,
      color: colors.textPrimary,
   },
   enrichmentMeta: {
      ...typography.caption,
      color: colors.textSecondary,
   },
   enrichmentWarning: {
      ...typography.caption,
      color: colors.textSecondary,
   },
   previewCategorySection: {
      gap: spacing.xs,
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
   categoryChipWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.xs,
   },
   categoryChip: {
      ...typography.caption,
      color: colors.textSecondary,
      fontWeight: "700",
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      overflow: "hidden",
   },
   categoryChipSelected: {
      color: colors.primaryDark,
      borderColor: colors.primary,
      backgroundColor: `${colors.primary}16`,
   },
   emptyCategoryText: {
      ...typography.caption,
      color: colors.textSecondary,
   },
   ctaSection: {
      gap: spacing.md,
      marginTop: spacing.xl,
   },
});
