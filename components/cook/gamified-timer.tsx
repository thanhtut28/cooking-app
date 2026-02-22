import { PauseIcon, PlayArrowIcon, StopIcon } from "@/components/cook/cook-icons";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { formatClock } from "@/lib/utils/format-time";
import { deriveDepthPitColors } from "@/lib/utils/depth-colors";
import * as Haptics from "expo-haptics";
import React, { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

interface GamifiedTimerProps {
   timerRemaining: number | null;
   durationSeconds: number | null;
   timerEndAtMs: number | null;
   pausedRemainingSeconds: number | null;
   isRunning: boolean;
   accentColor: string;
   onToggleTimer: () => void;
   onResetTimer: () => void;
}

function getProgressColor(ratio: number): string {
   if (ratio > 0.5) return colors.green;
   if (ratio > 0.2) return colors.gold;
   return colors.red;
}

function resolveRemainingSeconds(
   durationSeconds: number | null,
   timerEndAtMs: number | null,
   pausedRemainingSeconds: number | null,
   fallbackRemainingSeconds: number | null,
   nowMs: number,
): number | null {
   if (durationSeconds === null) return null;

   if (timerEndAtMs !== null) {
      return Math.max(0, Math.ceil((timerEndAtMs - nowMs) / 1000));
   }

   if (pausedRemainingSeconds !== null) {
      return Math.max(0, Math.min(durationSeconds, Math.ceil(pausedRemainingSeconds)));
   }

   if (fallbackRemainingSeconds !== null) {
      return Math.max(0, Math.min(durationSeconds, Math.ceil(fallbackRemainingSeconds)));
   }

   return durationSeconds;
}

interface CassetteButtonProps {
   title: string;
   onPress: () => void;
   color: string;
   ledgeColor: string;
   textColor: string;
   height?: number;
   icon?: ReactNode;
}

const CassetteButton = memo(function CassetteButton({
   title,
   onPress,
   color,
   ledgeColor,
   textColor,
   height = 48,
   icon,
}: CassetteButtonProps) {
   const translateY = useSharedValue(0);
   const { pitFill, pitBorder } = deriveDepthPitColors(ledgeColor);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = useCallback(() => {
      translateY.value = withTiming(6, { duration: 50 }); // Thocc feel: deep press down
      if (Platform.OS !== "web") {
         void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   }, [translateY]);

   const handlePressOut = useCallback(() => {
      translateY.value = withTiming(0, { duration: 150 });
   }, [translateY]);

   return (
      <Pressable
         onPress={onPress}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         style={[styles.cassetteBtnWrapper, { height: height + 6 }]}
      >
         {/* Deep shadow / hole */}
         <View
            style={[
               styles.cassetteBtnHole,
               { borderRadius: height / 4, backgroundColor: pitFill, borderColor: pitBorder },
            ]}
         />

         {/* The physical button body that moves */}
         <Animated.View
            style={[
               styles.cassetteBtnBody,
               {
                  backgroundColor: color,
                  height: height,
                  borderRadius: height / 4,
                  borderColor: ledgeColor,
               },
               animatedStyle,
            ]}
         >
            {/* Top highlight / Shimmer layer */}
            <View style={[styles.cassetteBtnGloss, { borderRadius: height / 4 - 2 }]} />

            <View style={styles.cassetteBtnContent}>
               {icon && <View style={styles.cassetteBtnIcon}>{icon}</View>}
               <Text style={[styles.cassetteBtnText, { color: textColor }]}>{title}</Text>
            </View>

            {/* Bottom bevel effect */}
            <View style={[styles.cassetteBtnBevel, { backgroundColor: ledgeColor }]} />
         </Animated.View>
      </Pressable>
   );
});

function GamifiedTimerComponent({
   timerRemaining,
   durationSeconds,
   timerEndAtMs,
   pausedRemainingSeconds,
   isRunning,
   accentColor,
   onToggleTimer,
   onResetTimer,
}: GamifiedTimerProps) {
   const [nowMs, setNowMs] = useState(() => Date.now());

   useEffect(() => {
      setNowMs(Date.now());
   }, [durationSeconds, isRunning, pausedRemainingSeconds, timerEndAtMs, timerRemaining]);

   useEffect(() => {
      if (!isRunning || timerEndAtMs === null) return;

      const interval = setInterval(() => {
         setNowMs(Date.now());
      }, 250);

      return () => clearInterval(interval);
   }, [isRunning, timerEndAtMs]);

   const resolvedRemainingSeconds = useMemo(
      () =>
         resolveRemainingSeconds(
            durationSeconds,
            timerEndAtMs,
            pausedRemainingSeconds,
            timerRemaining,
            nowMs,
         ),
      [durationSeconds, nowMs, pausedRemainingSeconds, timerEndAtMs, timerRemaining],
   );

   if (resolvedRemainingSeconds === null || durationSeconds === null) return null;

   const safeDuration = Math.max(durationSeconds, 1);
   const safeRemaining = Math.max(resolvedRemainingSeconds, 0);
   const progressRatio = safeRemaining / safeDuration;
   const timerColor = getProgressColor(progressRatio);

   return (
      <View style={styles.container}>
         <View style={styles.cassetteBody}>
            {/* Cassette Top Details (decorative) */}
            <View style={styles.cassetteTopGroove}>
               <View style={styles.screwHead} />
               <View style={styles.screwHead} />
            </View>

            {/* The Window (Digital/Analog Screen) */}
            <View style={styles.cassetteWindow}>
               <View style={styles.lcdScreen}>
                  {/* Progress bar recessed inside the screen */}
                  <View style={styles.progressTrack}>
                     <View
                        style={[
                           styles.progressFill,
                           {
                              backgroundColor: timerColor,
                              width: `${progressRatio * 100}%`,
                           },
                        ]}
                     />
                  </View>
                  <Text style={styles.timerDigits}>{formatClock(safeRemaining)}</Text>
               </View>
            </View>

            {/* Bottom Controls Area */}
            <View style={styles.controlsRow}>
               <View style={styles.buttonWrapper}>
                  <CassetteButton
                     title="RESET"
                     onPress={onResetTimer}
                     color="#E5E7EB" // Light gray cassette button
                     ledgeColor="#9CA3AF"
                     textColor="#374151" // Dark gray text
                     height={48}
                     icon={<StopIcon size={16} color="#374151" />}
                  />
               </View>
               <View style={styles.primaryButtonWrapper}>
                  <CassetteButton
                     title={isRunning ? "PAUSE" : "START"}
                     onPress={onToggleTimer}
                     color={isRunning ? "#FDE047" : "#34D399"} // Yellow for pause, green for play
                     ledgeColor={isRunning ? "#CA8A04" : "#059669"}
                     textColor={isRunning ? "#713F12" : "#064E3B"}
                     height={56}
                     icon={
                        isRunning ? (
                           <PauseIcon size={20} color="#713F12" />
                        ) : (
                           <PlayArrowIcon size={20} color="#064E3B" />
                        )
                     }
                  />
               </View>
            </View>
         </View>
      </View>
   );
}

export const GamifiedTimer = memo(GamifiedTimerComponent);

const styles = StyleSheet.create({
   container: {
      width: "100%",
      alignItems: "center",
      marginTop: spacing.xl,
      marginBottom: spacing.md,
   },
   cassetteBody: {
      backgroundColor: "#F3F4F6", // Off-white cassette base
      padding: spacing.md,
      paddingTop: spacing.sm,
      borderRadius: 12,
      width: "100%",
      maxWidth: 320,
      borderWidth: 3,
      borderColor: "#9CA3AF", // Gray border
      borderBottomWidth: 8,
      gap: spacing.md,
   },
   cassetteTopGroove: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: spacing.lg,
      marginBottom: -8, // Pulls the window window closer
      opacity: 0.5,
      zIndex: 1,
   },
   screwHead: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: "#D1D5DB",
      borderWidth: 1,
      borderColor: "#6B7280",
   },
   cassetteWindow: {
      backgroundColor: "#1F2937", // Dark casing behind tape
      borderRadius: 16,
      padding: 12, // Space around the LCD
      borderTopWidth: 4,
      borderColor: "#111827",
      borderBottomWidth: 2,
      borderBottomColor: "#374151",
      marginHorizontal: spacing.xs,
   },
   lcdScreen: {
      backgroundColor: "#D1FAE5", // Classic LCD green background
      borderRadius: 8,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderWidth: 2,
      borderColor: "#064E3B",
      alignItems: "center",
      gap: spacing.sm,
      shadowColor: "#10B981",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 4,
   },
   timerDigits: {
      fontFamily: "ui-monospace", // More digital feel
      fontWeight: "800",
      fontSize: 52,
      lineHeight: 60,
      color: "#022C22", // Very dark green
      letterSpacing: 2,
   },
   progressTrack: {
      width: "100%",
      height: 8,
      borderRadius: 4,
      backgroundColor: "#A7F3D0", // Inner LCD color off
      borderWidth: 1,
      borderColor: "#059669",
      overflow: "hidden",
   },
   progressFill: {
      height: "100%",
      borderRadius: 4,
   },
   controlsRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: spacing.md,
      marginTop: spacing.xs,
   },
   buttonWrapper: {
      flex: 1,
   },
   primaryButtonWrapper: {
      flex: 1.5,
   },
   cassetteBtnWrapper: {
      width: "100%",
      position: "relative",
   },
   cassetteBtnHole: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      top: 6,
      borderWidth: 2,
   },
   cassetteBtnBody: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      borderWidth: 2,
      borderBottomWidth: 0,
      overflow: "hidden",
      alignItems: "center",
      justifyContent: "center",
   },
   cassetteBtnGloss: {
      position: "absolute",
      top: 2,
      left: 2,
      right: 2,
      height: "40%",
      backgroundColor: "rgba(255,255,255,0.4)",
      zIndex: 1,
   },
   cassetteBtnContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
      marginBottom: 4, // Offset for the bevel
   },
   cassetteBtnIcon: {
      marginRight: spacing.xs,
   },
   cassetteBtnText: {
      fontFamily: "ui-rounded",
      fontWeight: "900",
      fontSize: 16,
      letterSpacing: 1,
   },
   cassetteBtnBevel: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 6,
      zIndex: 1,
   },
});
