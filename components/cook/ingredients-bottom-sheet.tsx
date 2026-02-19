import * as Haptics from "expo-haptics";
import { memo, useCallback } from "react";
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IngredientIcon } from "@/components/ingredient/ingredient-icon";
import { QuantityLabel } from "@/components/ingredient/quantity-label";
import { ChunkyButton } from "@/components/ui/chunky";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { Doc } from "@/convex/_generated/dataModel";

type RecipeDoc = Doc<"recipes">;
type RecipeIngredient = RecipeDoc["ingredients"][number];

interface IngredientsBottomSheetProps {
   visible: boolean;
   onClose: () => void;
   ingredients: RecipeIngredient[];
   quantityLabels: string[];
}

function IngredientItem({
   ingredient,
   quantityLabel,
}: {
   ingredient: RecipeIngredient;
   quantityLabel: string;
}) {
   return (
      <View style={styles.ingredientItem}>
         <IngredientIcon
            iconKey={ingredient.iconKey}
            ingredientName={ingredient.normalizedName ?? ingredient.name}
            size={24}
         />
         <QuantityLabel
            quantityUnitLabel={quantityLabel}
            ingredientName={ingredient.name}
            textStyle={styles.ingredientText}
            fractionTextStyle={styles.ingredientFractionText}
         />
      </View>
   );
}

function IngredientsBottomSheetComponent({
   visible,
   onClose,
   ingredients,
   quantityLabels,
}: IngredientsBottomSheetProps) {
   const insets = useSafeAreaInsets();

   const handleClose = useCallback(() => {
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onClose();
   }, [onClose]);

   return (
      <Modal transparent animationType="fade" visible={visible} onRequestClose={handleClose}>
         <View style={styles.overlay}>
            <Pressable style={styles.backdrop} onPress={handleClose} />
            <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
               <View style={styles.sheetHandle} />

               <View style={styles.header}>
                  <Text style={styles.title}>Ingredients</Text>
                  <Text style={styles.subtitle}>{ingredients.length} items to check</Text>
               </View>

               <ScrollView
                  style={styles.scroll}
                  contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
               >
                  {ingredients.map((ingredient, index) => (
                     <IngredientItem
                        key={index}
                        ingredient={ingredient}
                        quantityLabel={quantityLabels[index] ?? ""}
                     />
                  ))}
               </ScrollView>

               <View style={styles.closeButtonContainer}>
                  <ChunkyButton
                     title="Got it"
                     onPress={handleClose}
                     color={colors.primary}
                     ledgeColor={colors.primaryDark}
                     height={56}
                  />
               </View>
            </View>
         </View>
      </Modal>
   );
}

export const IngredientsBottomSheet = memo(IngredientsBottomSheetComponent);

const styles = StyleSheet.create({
   overlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(14, 17, 24, 0.45)",
   },
   backdrop: {
      ...StyleSheet.absoluteFillObject,
   },
   sheet: {
      backgroundColor: "#FFFFFF",
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      maxHeight: "80%",
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      gap: spacing.md,
   },
   sheetHandle: {
      alignSelf: "center",
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      marginBottom: spacing.sm,
   },
   header: {
      marginBottom: spacing.sm,
   },
   title: {
      ...typography.h3,
      color: colors.textPrimary,
   },
   subtitle: {
      ...typography.caption,
      color: colors.textSecondary,
      marginTop: 2,
   },
   scroll: {
      maxHeight: 400,
   },
   scrollContent: {
      gap: spacing.md,
      paddingVertical: spacing.sm,
   },
   ingredientItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      paddingVertical: spacing.xs,
   },
   ingredientText: {
      ...typography.body,
      color: colors.textPrimary,
      flex: 1,
   },
   ingredientFractionText: {
      fontSize: 12,
   },
   closeButtonContainer: {
      marginTop: spacing.sm,
   },
});
