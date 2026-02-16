import { StyleSheet, View } from "react-native";

import { HANDCRAFTED_INGREDIENT_ICON_RENDERERS } from "@/components/ingredient/ingredient-icons";
import {
  HANDCRAFTED_INGREDIENT_ICON_KEYS,
  type HandcraftedIngredientIconKey,
} from "@/lib/utils/ingredient-icon-keys";
import {
  UNKNOWN_INGREDIENT_ICON_KEY,
  resolveIngredientIconKey,
} from "@/lib/utils/ingredient-icons";

interface IngredientIconProps {
  iconKey?: string;
  ingredientName?: string;
  size?: number;
}

export function IngredientIcon({
  iconKey,
  ingredientName,
  size = 20,
}: IngredientIconProps) {
  const resolvedKey = resolveIngredientIconKey({ iconKey, ingredientName });
  const handcraftedKey = (
    (HANDCRAFTED_INGREDIENT_ICON_KEYS as readonly string[]).includes(resolvedKey)
      ? resolvedKey
      : UNKNOWN_INGREDIENT_ICON_KEY
  ) as HandcraftedIngredientIconKey;
  const Icon = HANDCRAFTED_INGREDIENT_ICON_RENDERERS[handcraftedKey];

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <Icon size={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
});
