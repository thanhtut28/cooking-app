import { type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors } from "@/constants/colors";
import { borderRadius, spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

const AnimatedView = Animated.createAnimatedComponent(View);

interface TextInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  icon?: ReactNode;
}

export function TextInput({
  value,
  onChangeText,
  placeholder,
  autoFocus,
  icon,
}: TextInputProps) {
  const borderProgress = useSharedValue(0);

  const animatedBorderStyle = useAnimatedStyle(() => {
    const r = 229 + (28 - 229) * borderProgress.value;
    const g = 229 + (176 - 229) * borderProgress.value;
    const b = 229 + (246 - 229) * borderProgress.value;
    return {
      borderColor: `rgb(${r}, ${g}, ${b})`,
    };
  });

  return (
    <AnimatedView style={[styles.container, animatedBorderStyle]}>
      {icon && <View style={styles.iconWrapper}>{icon}</View>}
      <RNTextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        onFocus={() => {
          borderProgress.value = withTiming(1, { duration: 150 });
        }}
        onBlur={() => {
          borderProgress.value = withTiming(0, { duration: 150 });
        }}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText("")} style={styles.clearButton}>
          <Text style={styles.clearText}>X</Text>
        </Pressable>
      )}
    </AnimatedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  iconWrapper: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  clearButton: {
    marginLeft: spacing.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  clearText: {
    ...typography.label,
    color: colors.textSecondary,
  },
});
