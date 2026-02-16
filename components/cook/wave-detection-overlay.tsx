import type { ComponentType } from "react";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { useWaveDetection } from "@/lib/hooks/use-wave-detection";

// Load Camera component safely -- unavailable in Expo Go
let CameraComponent: ComponentType<Record<string, unknown>> | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  CameraComponent = (
    require("react-native-vision-camera") as {
      Camera: ComponentType<Record<string, unknown>>;
    }
  ).Camera;
} catch {
  // VisionCamera not available (Expo Go)
}

interface WaveDetectionOverlayProps {
  enabled: boolean;
  onWaveDetected: () => void;
  canGoNext: boolean;
  onDenied?: () => void;
}

export function WaveDetectionOverlay({
  enabled,
  onWaveDetected,
  canGoNext,
  onDenied,
}: WaveDetectionOverlayProps) {
  const { status, device, format, frameProcessor, cameraIsActive } =
    useWaveDetection({
      enabled: enabled && canGoNext,
      onWaveDetected,
    });

  useEffect(() => {
    if (status === "denied" || status === "no_device") {
      onDenied?.();
    }
  }, [status, onDenied]);

  if (
    !CameraComponent ||
    !device ||
    !cameraIsActive ||
    !frameProcessor
  ) {
    return null;
  }

  return (
    <View style={styles.hiddenContainer}>
      <CameraComponent
        device={device}
        format={format}
        isActive={cameraIsActive}
        frameProcessor={frameProcessor}
        pixelFormat="rgb"
        photo={false}
        video={false}
        audio={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hiddenContainer: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
    overflow: "hidden",
  },
});
