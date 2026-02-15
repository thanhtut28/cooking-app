import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Badge } from "@/components/ui/badge";
import { colors } from "@/constants/colors";
import { borderRadius, spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ActionCardProps {
  title: string;
  description: string;
  iconColor: string;
  icon: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  delay: number;
}

function ChevronRight() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18l6-6-6-6"
        stroke={colors.border}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LinkIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
        stroke={colors.blue}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
        stroke={colors.blue}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BookOpenIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"
        stroke={colors.coral}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"
        stroke={colors.coral}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SparkleIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        stroke={colors.gold}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ShuffleIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"
        stroke={colors.green}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function WokIcon() {
  return (
    <Svg width={64} height={64} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 12c0 3.87 4.03 7 9 7s9-3.13 9-7"
        stroke={colors.coral}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeOpacity={0.6}
      />
      <Path
        d="M9 8s0-3 3-3 3 3 3 3"
        stroke={colors.coral}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeOpacity={0.4}
      />
    </Svg>
  );
}

function ActionCard({
  title,
  description,
  iconColor,
  icon,
  onPress,
  disabled,
  delay,
}: ActionCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(200).springify()}>
      <AnimatedPressable
        onPress={() => {
          if (disabled) return;
          if (Platform.OS === "ios") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          onPress?.();
        }}
        onPressIn={() => {
          if (!disabled) scale.value = withTiming(0.98, { duration: 60 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 100 });
        }}
        style={[
          styles.actionCard,
          disabled && styles.actionCardDisabled,
          animatedStyle,
        ]}
      >
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: `${iconColor}26` },
          ]}
        >
          {icon}
        </View>
        <View style={styles.actionContent}>
          <View style={styles.actionTitleRow}>
            <Text style={styles.actionTitle}>{title}</Text>
            {disabled && <Badge label="Coming Soon" variant="coming-soon" />}
          </View>
          <Text style={styles.actionDescription}>{description}</Text>
        </View>
        {!disabled && <ChevronRight />}
      </AnimatedPressable>
    </Animated.View>
  );
}

export default function CookScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.hero}>
        <WokIcon />
        <Text style={styles.heroTitle}>What's cooking?</Text>
        <Text style={styles.heroSubtitle}>
          Pick how you want to start
        </Text>
      </View>

      <View style={styles.actions}>
        <ActionCard
          title="Import from URL"
          description="Paste a recipe link from any website"
          iconColor={colors.blue}
          icon={<LinkIcon />}
          onPress={() => router.push("/recipe/import")}
          delay={0}
        />
        <ActionCard
          title="Pick from Cookbook"
          description="Choose a saved recipe to cook"
          iconColor={colors.coral}
          icon={<BookOpenIcon />}
          onPress={() => router.push("/(tabs)/cookbook")}
          delay={50}
        />
        <ActionCard
          title="AI Generate"
          description="Create a recipe from your ingredients"
          iconColor={colors.gold}
          icon={<SparkleIcon />}
          disabled
          delay={100}
        />
        <ActionCard
          title="Surprise Me"
          description="Let us pick something for you"
          iconColor={colors.green}
          icon={<ShuffleIcon />}
          disabled
          delay={150}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    alignItems: "center",
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  heroTitle: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  heroSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  actions: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  actionCardDisabled: {
    opacity: 0.6,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  actionContent: {
    flex: 1,
    gap: spacing.xxs,
  },
  actionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  actionTitle: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  actionDescription: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
