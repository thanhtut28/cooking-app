import type { StyleProp, TextStyle } from "react-native";
import { StyleSheet, Text } from "react-native";

import { normalizeIngredientTextForDisplay } from "@/lib/utils/ingredient-display-normalizer";

interface QuantityLabelProps {
  quantityUnitLabel?: string;
  ingredientName: string;
  textStyle?: StyleProp<TextStyle>;
  fractionTextStyle?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

const FRACTION_TOKEN_REGEX = /^\d+\/\d+$/;

function renderFractionToken(
  token: string,
  index: number,
  fractionTextStyle?: StyleProp<TextStyle>
) {
  const [numerator, denominator] = token.split("/");
  if (!numerator || !denominator) {
    return <Text key={`token-${index}`}>{token}</Text>;
  }

  return (
    <Text key={`fraction-${index}`}>
      <Text style={[styles.fractionText, fractionTextStyle]}>{numerator}</Text>
      <Text>/</Text>
      <Text style={[styles.fractionText, fractionTextStyle]}>{denominator}</Text>
    </Text>
  );
}

export function QuantityLabel({
  quantityUnitLabel,
  ingredientName,
  textStyle,
  fractionTextStyle,
  numberOfLines,
}: QuantityLabelProps) {
  const normalizedIngredientName = normalizeIngredientTextForDisplay(ingredientName);
  const normalizedQuantityUnitLabel = quantityUnitLabel
    ? normalizeIngredientTextForDisplay(quantityUnitLabel)
    : "";
  const label = normalizeIngredientTextForDisplay(
    normalizedQuantityUnitLabel
      ? `${normalizedQuantityUnitLabel} ${normalizedIngredientName}`
      : normalizedIngredientName
  );
  const tokens = label.split(/(\s+)/);
  const hasFraction = tokens.some((token) => FRACTION_TOKEN_REGEX.test(token));

  if (!hasFraction) {
    return (
      <Text style={textStyle} numberOfLines={numberOfLines}>
        {label}
      </Text>
    );
  }

  return (
    <Text style={textStyle} numberOfLines={numberOfLines}>
      {tokens.map((token, index) =>
        FRACTION_TOKEN_REGEX.test(token)
          ? renderFractionToken(token, index, fractionTextStyle)
          : (
            <Text key={`token-${index}`}>{token}</Text>
          )
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  fractionText: {
    fontSize: 11,
    lineHeight: 14,
  },
});
