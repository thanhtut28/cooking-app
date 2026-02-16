import * as Haptics from "expo-haptics";
import { type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
   FadeInUp,
   useAnimatedStyle,
   useSharedValue,
   withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Path, Pattern, Rect } from "react-native-svg";

import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

const SHADOW_DEPTH = 6;
const BUTTON_HEIGHT = 70;
const BORDER_RADIUS = 22;

/**
 * "Lively Texture" - A denser, more handcrafted-feeling background.
 * Uses a tight pattern with organic variations and a small uneven "splat".
 */
function PatternOverlay({ opacity = 0.08 }: { opacity?: number }) {
   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         <Svg
            style={StyleSheet.absoluteFill}
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid slice"
         >
            <Defs>
               <Pattern id="livelyGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  {/* Denser grid of soft dots */}
                  <Circle cx="4" cy="4" r="1.1" fill="white" opacity={opacity} />
                  <Circle cx="14" cy="14" r="0.9" fill="white" opacity={opacity * 0.7} />

                  {/* The "Small Uneven Shape" - a tiny organic splodge */}
                  <Path
                     d="M18,4 Q20,2 22,5 Q21,8 18,7 Z"
                     fill="white"
                     opacity={opacity * 0.5}
                     transform="rotate(15, 20, 5)"
                  />
               </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#livelyGrid)" transform="rotate(-10)" />

            {/* Broad organic movement */}
            <Path
               d="M-10,110 Q50,90 110,110"
               stroke="white"
               strokeWidth="20"
               fill="none"
               opacity={opacity * 0.15}
            />
         </Svg>
      </View>
   );
}

/**
 * "Premium Gloss" - Clean diagonal bands without the rim border.
 */
function GlossOverlay() {
   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         <Svg style={StyleSheet.absoluteFill} viewBox="0 0 400 70" preserveAspectRatio="none">
            {/* Soft base gloss bands */}
            <Path d="M-40,70 L60,70 L140,0 L40,0 Z" fill="white" opacity={0.14} />
            <Path d="M110,70 L160,70 L240,0 L190,0 Z" fill="white" opacity={0.09} />
            <Path d="M280,70 L380,70 L460,0 L360,0 Z" fill="white" opacity={0.12} />
         </Svg>
      </View>
   );
}

/**
 * Premium sparkle emblem for the corner.
 */
function SparkleEmblem() {
   return (
      <View style={styles.sparkleContainer} pointerEvents="none">
         <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            {/* External glow */}
            <Circle cx="12" cy="12" r="8" fill="white" opacity={0.1} />
            {/* Core spark */}
            <Path
               d="M12 4L13.2 10.8L20 12L13.2 13.2L12 20L10.8 13.2L4 12L10.8 10.8L12 4Z"
               fill="white"
               opacity={0.8}
            />
            <Circle cx="12" cy="12" r="2" fill="white" />
         </Svg>
      </View>
   );
}

interface BoldActionButtonProps {
   label: string;
   icon: ReactNode;
   color: string;
   colorDark: string;
   onPress?: () => void;
   enterDelay: number;
}

/**
 * Duolingo-style bold 3D button with separate shadow layer.
 */
export function BoldActionButton({
   label,
   icon,
   color,
   colorDark,
   onPress,
   enterDelay,
}: BoldActionButtonProps) {
   const translateY = useSharedValue(0);

   const innerStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = () => {
      translateY.value = withTiming(SHADOW_DEPTH, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   };

   const handlePressOut = () => {
      translateY.value = withTiming(0, { duration: 120 });
   };

   return (
      <Animated.View entering={FadeInUp.delay(enterDelay).duration(350).springify()}>
         <Pressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={styles.outerContainer}
         >
            <View style={[styles.shadowLayer, { backgroundColor: colorDark }]} />
            <Animated.View style={[styles.innerButton, { backgroundColor: color }, innerStyle]}>
               <PatternOverlay />
               <GlossOverlay />
               <SparkleEmblem />
               <View style={styles.iconContainer}>{icon}</View>
               <Text style={styles.boldLabel}>{label}</Text>
            </Animated.View>
         </Pressable>
      </Animated.View>
   );
}

interface ComingSoonCardProps {
   label: string;
   icon: ReactNode;
   color: string;
   colorDark: string;
   enterDelay: number;
}

/**
 * Colorful coming-soon card with static shadow ledge and gloss overlay.
 */
export function ComingSoonCard({ label, icon, color, colorDark, enterDelay }: ComingSoonCardProps) {
   return (
      <Animated.View entering={FadeInUp.delay(enterDelay).duration(350).springify()}>
         <View style={styles.outerContainer}>
            <View style={[styles.shadowLayer, { backgroundColor: colorDark }]} />
            <View style={[styles.innerButton, { backgroundColor: color }]}>
               <PatternOverlay opacity={0.04} />
               <GlossOverlay />
               <View style={styles.iconContainer}>{icon}</View>
               <Text style={styles.boldLabel}>{label}</Text>
               <View style={styles.comingSoonPill}>
                  <Text style={styles.comingSoonPillText}>LOCKED</Text>
               </View>
            </View>
         </View>
      </Animated.View>
   );
}

const styles = StyleSheet.create({
   outerContainer: {
      height: BUTTON_HEIGHT + SHADOW_DEPTH,
   },
   shadowLayer: {
      position: "absolute",
      top: SHADOW_DEPTH,
      left: 0,
      right: 0,
      height: BUTTON_HEIGHT,
      borderRadius: BORDER_RADIUS,
   },
   innerButton: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: BUTTON_HEIGHT,
      borderRadius: BORDER_RADIUS,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: spacing.md,
      paddingHorizontal: spacing.xl,
      overflow: "hidden",
   },
   iconContainer: {
      width: 60,
      height: 60,
      alignItems: "center",
      justifyContent: "center",
   },
   boldLabel: {
      ...typography.bodyBold,
      fontSize: 19,
      fontWeight: "900",
      color: "white",
      textTransform: "capitalize",
      letterSpacing: 0.3,
   },
   sparkleContainer: {
      position: "absolute",
      top: 4,
      right: 8,
   },
   comingSoonPill: {
      backgroundColor: "rgba(0, 0, 0, 0.08)",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
      marginLeft: "auto",
      borderWidth: 1.2,
      borderColor: "rgba(0, 0, 0, 0.12)",
      flexDirection: "row",
      alignItems: "center",
   },
   comingSoonPillText: {
      ...typography.label,
      fontSize: 10,
      color: "rgba(0, 0, 0, 0.45)",
      fontWeight: "800",
      letterSpacing: 0.5,
      textTransform: "uppercase",
   },
});
