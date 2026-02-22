import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useQuery } from "convex/react";

import { Button } from "@/components/ui/button";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";

function formatLocalDate(localDate: string | undefined): string {
  if (!localDate) {
    return "No activity yet";
  }
  return localDate;
}

export default function MyChefScreen() {
  const { data: session, isPending } = authClient.useSession();
  const profileSummary = useQuery(api.gamification.getProfileSummary.getProfileSummary);
  const achievementProgress = useQuery(api.achievements.getUserProgress.getUserProgress);
  const currentMascot = useQuery(api.mascots.getCurrentMascot.getCurrentMascot);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const unlockedAchievementCount = useMemo(
    () => achievementProgress?.filter((item) => item.unlocked).length ?? 0,
    [achievementProgress],
  );
  const topPendingAchievements = useMemo(() => {
    if (!achievementProgress) {
      return [];
    }
    return achievementProgress.filter((item) => !item.unlocked).slice(0, 3);
  }, [achievementProgress]);

  async function handleSignOut() {
    setIsSigningOut(true);
    setErrorMessage(null);

    try {
      const result = await authClient.signOut();
      if (result.error) {
        setErrorMessage(result.error.message ?? "Sign out failed.");
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Sign out failed.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>My Chef</Text>
      <Text style={styles.subtitle}>Profile, mascot, and achievements</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>
        <Text style={styles.email}>
          {isPending
            ? "Loading session..."
            : session?.user.email ?? "Signed in with no email"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Progress</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Level</Text>
          <Text style={styles.metricValue}>{profileSummary?.level ?? 1}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Rank</Text>
          <Text style={styles.metricValue}>{profileSummary?.levelTitle ?? "Kitchen Rookie"}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>XP</Text>
          <Text style={styles.metricValue}>
            {profileSummary ? `${profileSummary.xp} / ${profileSummary.nextLevelXp}` : "Loading..."}
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Current streak</Text>
          <Text style={styles.metricValue}>{profileSummary?.currentStreak ?? 0} days</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Longest streak</Text>
          <Text style={styles.metricValue}>{profileSummary?.longestStreak ?? 0} days</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Active days</Text>
          <Text style={styles.metricValue}>{profileSummary?.activeDayCount ?? 0}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Skill Paths</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Knife skill</Text>
          <Text style={styles.metricValue}>
            Lv.{profileSummary?.knifeLevel ?? 1} ({profileSummary?.knifeXp ?? 0} XP)
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Heat control</Text>
          <Text style={styles.metricValue}>
            Lv.{profileSummary?.heatLevel ?? 1} ({profileSummary?.heatXp ?? 0} XP)
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Flavor mastery</Text>
          <Text style={styles.metricValue}>
            Lv.{profileSummary?.flavorLevel ?? 1} ({profileSummary?.flavorXp ?? 0} XP)
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recipes</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Saved (unique)</Text>
          <Text style={styles.metricValue}>{profileSummary?.uniqueSavedRecipeCount ?? 0}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Completed (unique)</Text>
          <Text style={styles.metricValue}>
            {profileSummary?.uniqueCompletedRecipeCount ?? 0}
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Last active</Text>
          <Text style={styles.metricValue}>
            {formatLocalDate(profileSummary?.lastActiveDate)}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mascot</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Current</Text>
          <Text style={styles.metricValue}>{currentMascot?.name ?? "MyChef"}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Milestone unlocked</Text>
          <Text style={styles.metricValue}>
            {profileSummary?.hasMilestoneMascotUnlocked ? "Yes" : "No"}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Achievements</Text>
        <Text style={styles.achievementSummary}>
          {achievementProgress
            ? `${unlockedAchievementCount}/${achievementProgress.length} unlocked`
            : "Loading achievements..."}
        </Text>
        {topPendingAchievements.length > 0 ? (
          topPendingAchievements.map((item) => (
            <View key={String(item.achievementId)} style={styles.achievementRow}>
              <Text style={styles.achievementName}>{item.name}</Text>
              <Text style={styles.achievementProgress}>
                {item.progress}/{item.threshold}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.achievementEmpty}>No pending achievements.</Text>
        )}
      </View>

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <Button
        title="Sign Out"
        onPress={handleSignOut}
        variant="secondary"
        color={colors.coral}
        loading={isSigningOut}
        disabled={isPending || isSigningOut}
        style={styles.signOutButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  contentContainer: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardTitle: {
    ...typography.label,
    color: colors.textPrimary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  metricLabel: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  metricValue: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    textAlign: "right",
  },
  email: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  achievementSummary: {
    ...typography.body,
    color: colors.textSecondary,
  },
  achievementRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  achievementName: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  achievementProgress: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  achievementEmpty: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  error: {
    ...typography.caption,
    color: colors.red,
    marginTop: spacing.xs,
  },
  signOutButton: {
    marginTop: spacing.md,
  },
});
