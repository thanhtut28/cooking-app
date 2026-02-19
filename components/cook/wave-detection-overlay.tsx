import type { ComponentType } from "react";
import Constants from "expo-constants";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useWaveDetection } from "@/lib/hooks/use-wave-detection";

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
  const isExpoGo =
    Constants.appOwnership === "expo" ||
    Constants.executionEnvironment === "storeClient";
  const [cameraComponent, setCameraComponent] =
    useState<ComponentType<any> | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadCameraComponent() {
      if (isExpoGo) {
        if (mounted) {
          setCameraComponent(null);
        }
        return;
      }

      try {
        const module = await import("react-native-vision-camera");
        if (mounted) {
          setCameraComponent(() => module.Camera);
        }
      } catch {
        if (mounted) {
          setCameraComponent(null);
        }
      }
    }

    void loadCameraComponent();

    return () => {
      mounted = false;
    };
  }, [isExpoGo]);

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

  if (!cameraComponent || !device || !cameraIsActive || !frameProcessor) {
    return null;
  }

  const CameraView = cameraComponent;

  return (
    <View style={styles.hiddenContainer}>
      <CameraView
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
