import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import Svg, { Path } from "react-native-svg";

import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/text-input";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { authClient } from "@/lib/auth-client";

type AuthMode = "sign-in" | "sign-up";

function MailIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 6h16v12H4z"
        stroke={colors.textSecondary}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M4 7l8 6 8-6"
        stroke={colors.textSecondary}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LockIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 10h10v10H7z"
        stroke={colors.textSecondary}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M9 10V8a3 3 0 0 1 6 0v2"
        stroke={colors.textSecondary}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function UserIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
        stroke={colors.textSecondary}
        strokeWidth={1.8}
      />
      <Path
        d="M5 20a7 7 0 0 1 14 0"
        stroke={colors.textSecondary}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function AuthScreen() {
  const { isPending: isSessionPending } = authClient.useSession();

  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = useMemo(
    () => (mode === "sign-in" ? "Welcome Back" : "Create Account"),
    [mode]
  );

  const subtitle = useMemo(
    () =>
      mode === "sign-in"
        ? "Sign in to access your recipes and timers."
        : "Create your account to start building your cookbook.",
    [mode]
  );

  async function handleSubmit() {
    if (!email.trim() || !password.trim() || (mode === "sign-up" && !name.trim())) {
      setErrorMessage("Fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (mode === "sign-in") {
        const result = await authClient.signIn.email({
          email: email.trim(),
          password,
        });

        if (result.error) {
          setErrorMessage(result.error.message ?? "Sign in failed.");
        }
      } else {
        const result = await authClient.signUp.email({
          email: email.trim(),
          password,
          name: name.trim(),
        });

        if (result.error) {
          setErrorMessage(result.error.message ?? "Sign up failed.");
        } else {
          setMode("sign-in");
          setPassword("");
          setErrorMessage("Account created. Please sign in.");
        }
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Authentication failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.bgOrb} />

      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.form}>
          {mode === "sign-up" ? (
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Name"
              icon={<UserIcon />}
            />
          ) : null}

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            icon={<MailIcon />}
          />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            icon={<LockIcon />}
          />

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <Button
            title={mode === "sign-in" ? "Sign In" : "Create Account"}
            onPress={handleSubmit}
            loading={isSubmitting || isSessionPending}
            disabled={isSubmitting || isSessionPending}
          />

          <Button
            title={
              mode === "sign-in"
                ? "Need an account? Sign Up"
                : "Already have an account? Sign In"
            }
            variant="ghost"
            color={colors.blue}
            onPress={() => {
              setErrorMessage(null);
              setMode((current) =>
                current === "sign-in" ? "sign-up" : "sign-in"
              );
            }}
            disabled={isSubmitting || isSessionPending}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  bgOrb: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    top: -120,
    right: -100,
    backgroundColor: `${colors.blue}18`,
  },
  content: {
    gap: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  errorText: {
    ...typography.caption,
    color: colors.red,
  },
});
