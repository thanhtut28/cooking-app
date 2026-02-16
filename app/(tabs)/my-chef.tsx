import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/ui/button";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { authClient } from "@/lib/auth-client";

export default function MyChefScreen() {
  const { data: session, isPending } = authClient.useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    <View style={styles.container}>
      <Text style={styles.title}>My Chef</Text>
      <Text style={styles.subtitle}>Profile, mascot, and achievements</Text>
      <Text style={styles.email}>
        {isPending
          ? "Loading session..."
          : session?.user.email ?? "Signed in with no email"}
      </Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
  },
  email: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  error: {
    ...typography.caption,
    color: colors.red,
    marginTop: spacing.sm,
  },
  signOutButton: {
    marginTop: spacing.lg,
    minWidth: 160,
  },
});
