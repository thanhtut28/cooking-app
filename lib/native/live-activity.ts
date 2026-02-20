import Constants from "expo-constants";
import { NativeModules, Platform } from "react-native";

export interface CookingLiveActivityPayload {
  recipeTitle: string;
  stepLabel: string;
  stepDescription: string;
  stepIndex: number;
  totalSteps: number;
  remainingSeconds: number;
  endAtMs: number;
  isRunning: boolean;
}

interface SousChefLiveActivityModule {
  isSupported?: () => boolean;
  startCookingTimerActivity?: (
    payload: CookingLiveActivityPayload
  ) => Promise<string> | string;
  updateCookingTimerActivity?: (
    activityId: string,
    payload: CookingLiveActivityPayload
  ) => Promise<void> | void;
  endCookingTimerActivity?: (activityId: string) => Promise<void> | void;
}

let hasWarnedMissingModule = false;

function isExpoGoClient(): boolean {
  return (
    Constants.appOwnership === "expo" ||
    Constants.executionEnvironment === "storeClient"
  );
}

function getNativeModule(): SousChefLiveActivityModule | null {
  if (Platform.OS !== "ios" || isExpoGoClient()) {
    return null;
  }

  const nativeModule = NativeModules
    .SousChefLiveActivity as SousChefLiveActivityModule | undefined;

  if (!nativeModule) {
    if (!hasWarnedMissingModule) {
      hasWarnedMissingModule = true;
      console.warn(
        "SousChefLiveActivity native module is not installed. Falling back to in-app timer only."
      );
    }
    return null;
  }

  return nativeModule;
}

export function isLiveActivityAvailable(): boolean {
  const nativeModule = getNativeModule();
  if (!nativeModule) {
    return false;
  }
  try {
    return nativeModule.isSupported ? nativeModule.isSupported() : true;
  } catch {
    return false;
  }
}

export async function startCookingLiveActivity(
  payload: CookingLiveActivityPayload
): Promise<string | null> {
  const nativeModule = getNativeModule();
  if (!nativeModule || !nativeModule.startCookingTimerActivity) {
    return null;
  }

  try {
    const activityId = await Promise.resolve(
      nativeModule.startCookingTimerActivity(payload)
    );
    return activityId ?? null;
  } catch {
    return null;
  }
}

export async function updateCookingLiveActivity(
  activityId: string,
  payload: CookingLiveActivityPayload
): Promise<void> {
  const nativeModule = getNativeModule();
  if (!nativeModule || !nativeModule.updateCookingTimerActivity) {
    return;
  }

  try {
    await Promise.resolve(
      nativeModule.updateCookingTimerActivity(activityId, payload)
    );
  } catch {
    // Ignore transient native failures to avoid interrupting the cooking flow.
  }
}

export async function endCookingLiveActivity(activityId: string): Promise<void> {
  const nativeModule = getNativeModule();
  if (!nativeModule || !nativeModule.endCookingTimerActivity) {
    return;
  }

  try {
    await Promise.resolve(nativeModule.endCookingTimerActivity(activityId));
  } catch {
    // Ignore transient native failures to avoid interrupting the cooking flow.
  }
}
