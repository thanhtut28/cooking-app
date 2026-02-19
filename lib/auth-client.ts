import {
  convexClient,
  crossDomainClient,
} from "@convex-dev/better-auth/client/plugins";
import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const rawScheme = Constants.expoConfig?.scheme;
const scheme = Array.isArray(rawScheme) ? rawScheme[0] ?? "souschef" : rawScheme ?? "souschef";
const storagePrefix = `${scheme}-better-auth`;
const rawConvexSiteUrl = process.env.EXPO_PUBLIC_CONVEX_SITE_URL;
const convexSiteUrl = Array.isArray(rawConvexSiteUrl)
  ? rawConvexSiteUrl[0]
  : rawConvexSiteUrl;

const plugins =
  Platform.OS === "web"
    ? [convexClient(), crossDomainClient({ storagePrefix })]
    : [
        convexClient(),
        expoClient({
          scheme,
          storagePrefix,
          storage: SecureStore,
        }),
      ];

export const authClient = createAuthClient({
  baseURL: convexSiteUrl,
  plugins,
});
