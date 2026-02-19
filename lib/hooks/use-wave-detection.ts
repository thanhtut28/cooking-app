import * as Haptics from "expo-haptics";
import Constants from "expo-constants";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { useSharedValue } from "react-native-reanimated";

// ---------------------------------------------------------------------------
// VisionCamera graceful loading
// ---------------------------------------------------------------------------
// VisionCamera requires native modules unavailable in Expo Go. We load via
// require() with stub fallbacks so the hook always calls the same number of
// React hooks regardless of availability. When stubs are active, useCameraDevice
// returns undefined -> status stays "no_device" -> detection silently disabled.
// ---------------------------------------------------------------------------

interface PermissionHookResult {
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
}

interface FrameData {
  width: number;
  height: number;
  toArrayBuffer: () => ArrayBuffer;
}

type DeviceResult = Record<string, unknown> | undefined;
type FormatResult = Record<string, unknown> | undefined;
type FrameProcessorResult = Record<string, unknown> | undefined;
type FormatFilter = { videoResolution: { width: number; height: number } };

function useNoOpPermission(): PermissionHookResult {
  return { hasPermission: false, requestPermission: async () => false };
}
function useNoOpDevice(): DeviceResult {
  return undefined;
}
function useNoOpFormat(
  _device: DeviceResult,
  _filters: FormatFilter[]
): FormatResult {
  return undefined;
}
function useNoOpFrameProcessor(
  _fn: (frame: FrameData) => void,
  _deps: readonly unknown[]
): FrameProcessorResult {
  return undefined;
}
function noOpRunAtTargetFps(_fps: number, _fn: () => void) {}

let useCameraPermission: () => PermissionHookResult = useNoOpPermission;
let useCameraDevice: (position: "front" | "back") => DeviceResult =
  useNoOpDevice;
let useCameraFormat: (
  device: DeviceResult,
  filters: FormatFilter[]
) => FormatResult = useNoOpFormat;
let useFrameProcessor: (
  fn: (frame: FrameData) => void,
  deps: readonly unknown[]
) => FrameProcessorResult = useNoOpFrameProcessor;
let runAtTargetFps: (fps: number, fn: () => void) => void =
  noOpRunAtTargetFps;

const isExpoGo =
  Constants.appOwnership === "expo" ||
  Constants.executionEnvironment === "storeClient";
const canLoadVisionCamera = Platform.OS !== "web" && !isExpoGo;

if (canLoadVisionCamera) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const vc = require("react-native-vision-camera") as {
      useCameraPermission: typeof useCameraPermission;
      useCameraDevice: typeof useCameraDevice;
      useCameraFormat: typeof useCameraFormat;
      useFrameProcessor: typeof useFrameProcessor;
      runAtTargetFps: typeof runAtTargetFps;
    };
    useCameraPermission = vc.useCameraPermission;
    useCameraDevice = vc.useCameraDevice;
    useCameraFormat = vc.useCameraFormat;
    useFrameProcessor = vc.useFrameProcessor;
    runAtTargetFps = vc.runAtTargetFps;
  } catch {
    // VisionCamera native module not available (Expo Go / unbuilt native app)
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

type WaveDetectionStatus =
  | "idle"
  | "requesting_permission"
  | "active"
  | "denied"
  | "no_device";

interface UseWaveDetectionOptions {
  enabled: boolean;
  onWaveDetected: () => void;
}

export function useWaveDetection({
  enabled,
  onWaveDetected,
}: UseWaveDetectionOptions) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice("front");
  const format = useCameraFormat(device, [
    { videoResolution: { width: 640, height: 480 } },
  ]);

  const [status, setStatus] = useState<WaveDetectionStatus>("idle");
  const permissionRequestedRef = useRef(false);
  const onWaveDetectedRef = useRef(onWaveDetected);
  onWaveDetectedRef.current = onWaveDetected;

  // Shared values for frame processor worklet state
  const brightnessBuffer = useSharedValue<number[]>([]);
  const bufferIndex = useSharedValue(0);
  const occlusionCount = useSharedValue(0);
  const firstOcclusionMs = useSharedValue(0);
  const lastOcclusionMs = useSharedValue(0);
  const cooldownUntilMs = useSharedValue(0);
  const waveDetectedFlag = useSharedValue(false);

  const isDetecting = status === "active";
  const cameraIsActive = isDetecting && enabled;

  // Determine status based on permission and device availability
  useEffect(() => {
    if (!enabled) {
      setStatus("idle");
      return;
    }

    if (!device) {
      setStatus("no_device");
      return;
    }

    if (hasPermission) {
      setStatus("active");
      return;
    }

    if (permissionRequestedRef.current) {
      setStatus("denied");
      return;
    }

    // Auto-request permission on first enable
    permissionRequestedRef.current = true;
    setStatus("requesting_permission");
    void requestPermission().then((granted) => {
      setStatus(granted ? "active" : "denied");
    });
  }, [enabled, device, hasPermission, requestPermission]);

  const frameProcessor = useFrameProcessor(
    (frame) => {
      "worklet";

      runAtTargetFps(8, () => {
        "worklet";

        const now = Date.now();

        if (now < cooldownUntilMs.value) return;

        const width = frame.width;
        const height = frame.height;
        const buffer = frame.toArrayBuffer();
        const data = new Uint8Array(buffer);

        // Sample center 25% of frame at stride=4 (~4,800 pixels)
        const centerX = Math.floor(width / 4);
        const centerY = Math.floor(height / 4);
        const sampleWidth = Math.floor(width / 2);
        const sampleHeight = Math.floor(height / 2);
        const stride = 4;
        const bytesPerPixel = 3; // RGB

        let luminanceSum = 0;
        let sampleCount = 0;

        for (let y = centerY; y < centerY + sampleHeight; y += stride) {
          for (let x = centerX; x < centerX + sampleWidth; x += stride) {
            const pixelOffset = (y * width + x) * bytesPerPixel;
            const r = data[pixelOffset] ?? 0;
            const g = data[pixelOffset + 1] ?? 0;
            const b = data[pixelOffset + 2] ?? 0;
            luminanceSum += 0.299 * r + 0.587 * g + 0.114 * b;
            sampleCount++;
          }
        }

        if (sampleCount === 0) return;
        const avgBrightness = luminanceSum / sampleCount;

        // Update rolling baseline (circular buffer of 10)
        const history = brightnessBuffer.value;
        const maxHistory = 10;

        if (history.length < maxHistory) {
          brightnessBuffer.value = [...history, avgBrightness];
        } else {
          const idx = bufferIndex.value % maxHistory;
          const updated = [...history];
          updated[idx] = avgBrightness;
          brightnessBuffer.value = updated;
          bufferIndex.value = idx + 1;
        }

        // Need at least 3 baseline samples before detecting
        if (brightnessBuffer.value.length < 3) return;

        // Compute baseline average
        const baselineArr = brightnessBuffer.value;
        let baselineSum = 0;
        for (let i = 0; i < baselineArr.length; i++) {
          baselineSum += baselineArr[i]!;
        }
        const baseline = baselineSum / baselineArr.length;

        // Very dark environment guard -- skip to avoid noise-driven false positives
        if (baseline < 10) return;

        // Detect occlusion: brightness drops >35% below baseline
        const isOcclusion = avgBrightness < baseline * 0.65;

        if (isOcclusion) {
          // Debounce: min 200ms gap between occlusions
          if (now - lastOcclusionMs.value < 200) return;

          lastOcclusionMs.value = now;

          // Start new window or continue existing one
          if (
            occlusionCount.value === 0 ||
            now - firstOcclusionMs.value > 1500
          ) {
            occlusionCount.value = 1;
            firstOcclusionMs.value = now;
          } else {
            occlusionCount.value = occlusionCount.value + 1;
          }

          // Wave detected: 2+ occlusion events within 1500ms window
          if (occlusionCount.value >= 2) {
            waveDetectedFlag.value = true;
            cooldownUntilMs.value = now + 2000;
            occlusionCount.value = 0;
          }
        }
      });
    },
    [
      brightnessBuffer,
      bufferIndex,
      occlusionCount,
      firstOcclusionMs,
      lastOcclusionMs,
      cooldownUntilMs,
      waveDetectedFlag,
    ]
  );

  // Poll waveDetectedFlag from JS thread at 100ms interval
  useEffect(() => {
    if (!cameraIsActive) return;

    const interval = setInterval(() => {
      if (waveDetectedFlag.value) {
        waveDetectedFlag.value = false;

        if (Platform.OS !== "web") {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        }

        onWaveDetectedRef.current();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [cameraIsActive, waveDetectedFlag]);

  // Reset worklet state when detection deactivates
  useEffect(() => {
    if (cameraIsActive) return;

    brightnessBuffer.value = [];
    bufferIndex.value = 0;
    occlusionCount.value = 0;
    firstOcclusionMs.value = 0;
    lastOcclusionMs.value = 0;
    cooldownUntilMs.value = 0;
    waveDetectedFlag.value = false;
  }, [
    cameraIsActive,
    brightnessBuffer,
    bufferIndex,
    occlusionCount,
    firstOcclusionMs,
    lastOcclusionMs,
    cooldownUntilMs,
    waveDetectedFlag,
  ]);

  const requestAndEnable = useCallback(async () => {
    if (hasPermission) {
      setStatus("active");
      return;
    }

    permissionRequestedRef.current = true;
    setStatus("requesting_permission");
    const granted = await requestPermission();
    setStatus(granted ? "active" : "denied");
  }, [hasPermission, requestPermission]);

  return {
    status,
    isDetecting,
    device,
    format,
    frameProcessor: cameraIsActive ? frameProcessor : undefined,
    cameraIsActive,
    requestAndEnable,
  };
}
