import { type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { colors } from "@/constants/colors";
import { borderRadius, spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  color?: string;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  color = colors.coral,
  disabled = false,
  loading = false,
  icon,
  style,
}: ButtonProps) {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const darkColor = darkenColor(color);
  const isPrimary = variant === "primary";
  const isGhost = variant === "ghost";

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  function handlePressIn() {
    scale.value = withTiming(0.97, { duration: 60 });
    translateY.value = withTiming(isPrimary ? 2 : 1, { duration: 60 });
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }

  function handlePressOut() {
    scale.value = withTiming(1, { duration: 100 });
    translateY.value = withTiming(0, { duration: 100 });
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[
        styles.base,
        isPrimary && [
          styles.primary,
          { backgroundColor: color, borderBottomColor: darkColor },
        ],
        variant === "secondary" && [
          styles.secondary,
          { borderColor: color },
        ],
        isGhost && styles.ghost,
        (disabled || loading) && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={isPrimary ? colors.textInverse : color}
          size="small"
        />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.label,
              isPrimary && styles.labelPrimary,
              variant === "secondary" && { color },
              isGhost && { color },
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </AnimatedPressable>
  );
}

function darkenColor(hex: string): string {
  const colorMap: Record<string, string> = {
    [colors.coral]: colors.coralDark,
    [colors.red]: colors.redDark,
    [colors.green]: colors.greenDark,
    [colors.gold]: colors.goldDark,
    [colors.purple]: colors.purpleDark,
    [colors.blue]: colors.blueDark,
  };
  return colorMap[hex] ?? colors.coralDark;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    minHeight: 48,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
  },
  primary: {
    borderBottomWidth: 3,
  },
  secondary: {
    backgroundColor: "transparent",
    borderWidth: 2,
  },
  ghost: {
    backgroundColor: "transparent",
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  labelPrimary: {
    color: colors.textInverse,
  },
});
