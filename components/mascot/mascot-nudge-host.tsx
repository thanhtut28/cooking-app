import * as Haptics from "expo-haptics";
import type { ImageSource } from "expo-image";
import { memo, useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { MascotAvatar } from "@/components/mascot/mascot-avatar";
import { MascotBubble } from "@/components/mascot/mascot-bubble";
import { spacing } from "@/constants/spacing";
import type { MascotNudge } from "@/lib/mascot/types";

function triggerHaptic(preset: MascotNudge["hapticPreset"]) {
  if (Platform.OS !== "ios" && Platform.OS !== "android") {
    return;
  }

  if (preset === "success") {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    return;
  }

  if (preset === "warning") {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    return;
  }

  if (preset === "selection") {
    void Haptics.selectionAsync();
  }
}

export const MascotNudgeHost = memo(function MascotNudgeHost({
  nudge,
  mascotSource,
  enabled,
  onPress,
  disableHaptics,
  reserveHeight = 84,
  style,
}: {
  nudge: MascotNudge;
  mascotSource?: ImageSource | null;
  enabled: boolean;
  onPress?: () => void;
  disableHaptics?: boolean;
  reserveHeight?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [reducedMotionEnabled, setReducedMotionEnabled] = useState(false);

  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    let mounted = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then(isEnabled => {
        if (mounted) {
          setReducedMotionEnabled(isEnabled);
        }
      })
      .catch(() => {
        if (mounted) {
          setReducedMotionEnabled(false);
        }
      });

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      nextValue => {
        setReducedMotionEnabled(nextValue);
      },
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    opacity.value = 0;
    translateY.value = 6;
    scale.value = 0.98;

    const shouldUseReducedMotion = reducedMotionEnabled;
    const preset = nudge.motionPreset;

    opacity.value = withTiming(1, { duration: 220 });

    if (shouldUseReducedMotion) {
      translateY.value = withTiming(0, { duration: 220 });
      scale.value = withTiming(1, { duration: 220 });
    } else if (preset === "gentle_bounce") {
      translateY.value = withSequence(
        withTiming(-4, { duration: 130 }),
        withTiming(0, { duration: 190 }),
      );
      scale.value = withTiming(1, { duration: 200 });
    } else if (preset === "pop_celebrate") {
      scale.value = withSequence(
        withTiming(1.04, { duration: 120 }),
        withTiming(1, { duration: 190 }),
      );
      translateY.value = withTiming(0, { duration: 170 });
    } else if (preset === "wiggle_hint") {
      translateY.value = withSequence(
        withTiming(-2, { duration: 110 }),
        withTiming(2, { duration: 120 }),
        withTiming(0, { duration: 120 }),
      );
      scale.value = withTiming(1, { duration: 190 });
    } else {
      translateY.value = withTiming(0, { duration: 220 });
      scale.value = withTiming(1, { duration: 220 });
    }

    if (enabled && !disableHaptics) {
      triggerHaptic(nudge.hapticPreset);
    }
  }, [
    disableHaptics,
    enabled,
    nudge,
    opacity,
    reducedMotionEnabled,
    scale,
    translateY,
  ]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      style={[styles.wrapper, { minHeight: reserveHeight }, style]}
    >
      <Animated.View style={[styles.contentRow, animatedStyle]}>
        <View style={styles.avatarWrap}>
          <MascotAvatar size={64} source={mascotSource} />
        </View>
        <MascotBubble message={nudge.message} />
      </Animated.View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: "center",
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatarWrap: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
  },
});
