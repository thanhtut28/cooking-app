import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ConvexProviderWithAuth, ConvexReactClient, useMutation } from "convex/react";
import * as Network from "expo-network";
import { Stack, usePathname, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import { OfflineSyncProvider } from "@/lib/offline/offline-sync-context";
import { loadCachedUserIdForSession } from "@/lib/offline/storage";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

export const unstable_settings = {
  anchor: "(tabs)",
};

function useAuthFromBetterAuth() {
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const sessionId = session?.session.id ?? null;

  const fetchAccessToken = useCallback(async () => {
    if (!sessionId) {
      return null;
    }

    try {
      const tokenResponse = await authClient.convex.token();
      return tokenResponse.data?.token ?? null;
    } catch {
      return null;
    }
  }, [sessionId]);

  return useMemo(
    () => ({
      isLoading: isSessionPending,
      isAuthenticated: Boolean(session),
      fetchAccessToken,
    }),
    [fetchAccessToken, isSessionPending, session]
  );
}

function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const ensureCurrentUser = useMutation(api.users.ensureUser.ensureCurrentUser);
  const { data: session, isPending: isSessionPending } = authClient.useSession();

  const [ensuredSessionId, setEnsuredSessionId] = useState<string | null>(null);
  const [isEnsuringUser, setIsEnsuringUser] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const sessionId = session?.session.id ?? null;

  useEffect(() => {
    if (isSessionPending) {
      return;
    }

    if (!sessionId) {
      setEnsuredSessionId(null);
      setIsEnsuringUser(false);
      setErrorMessage(null);
      if (pathname !== "/auth") {
        router.replace("/auth");
      }
      return;
    }

    if (ensuredSessionId === sessionId) {
      setIsEnsuringUser(false);
      setErrorMessage(null);
      if (pathname === "/auth") {
        router.replace("/(tabs)");
      }
      return;
    }

    let cancelled = false;
    setIsEnsuringUser(true);
    setErrorMessage(null);

    ensureCurrentUser({})
      .then(() => {
        if (cancelled) {
          return;
        }

        setEnsuredSessionId(sessionId);
        setIsEnsuringUser(false);

        if (pathname === "/auth") {
          router.replace("/(tabs)");
        }
      })
      .catch(async (error) => {
        if (cancelled) {
          return;
        }

        const cachedUserId = sessionId
          ? await loadCachedUserIdForSession(sessionId).catch(() => null)
          : null;
        const networkState = await Network.getNetworkStateAsync().catch(() => null);
        if (cancelled) {
          return;
        }
        const isOffline = Boolean(
          networkState &&
            (networkState.isInternetReachable === false ||
              networkState.isConnected === false)
        );

        if (sessionId && cachedUserId && isOffline) {
          setEnsuredSessionId(sessionId);
          setIsEnsuringUser(false);
          setErrorMessage(null);
          if (pathname === "/auth") {
            router.replace("/(tabs)");
          }
          return;
        }

        setIsEnsuringUser(false);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to initialize your account."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [
    attempt,
    ensureCurrentUser,
    ensuredSessionId,
    isSessionPending,
    pathname,
    router,
    sessionId,
  ]);

  const isRedirectingToAuth =
    !isSessionPending && !sessionId && pathname !== "/auth";
  const isRedirectingToApp =
    !isSessionPending &&
    Boolean(sessionId) &&
    ensuredSessionId === sessionId &&
    pathname === "/auth";
  const isBootstrapping =
    isSessionPending ||
    isEnsuringUser ||
    (Boolean(sessionId) && ensuredSessionId !== sessionId);

  if (errorMessage) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.errorTitle}>Authentication setup failed</Text>
        <Text style={styles.errorText}>{errorMessage}</Text>
        <Button
          title="Retry"
          onPress={() => {
            setEnsuredSessionId(null);
            setAttempt((current) => current + 1);
          }}
          style={styles.retryButton}
        />
      </View>
    );
  }

  if (isBootstrapping || isRedirectingToAuth || isRedirectingToApp) {
    return (
      <View style={styles.centerState}>
        <LoadingSpinner messages={["Preparing your kitchen..."]} />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.gestureRoot}>
      <ConvexProviderWithAuth client={convex} useAuth={useAuthFromBetterAuth}>
        <AuthBootstrap>
          <OfflineSyncProvider>
            <Stack>
              <Stack.Screen name="auth" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="cook" options={{ headerShown: false }} />
              <Stack.Screen name="onboarding" options={{ headerShown: false }} />
              <Stack.Screen name="recipe" options={{ headerShown: false }} />
            </Stack>
          </OfflineSyncProvider>
        </AuthBootstrap>
        <StatusBar style="dark" />
      </ConvexProviderWithAuth>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  centerState: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
  },
  errorTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: "center",
  },
  errorText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.sm,
  },
  retryButton: {
    marginTop: spacing.lg,
    minWidth: 160,
  },
});
