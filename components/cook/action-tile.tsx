import * as Haptics from "expo-haptics";
import { type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
   Easing,
   FadeInUp,
   useAnimatedStyle,
   useSharedValue,
   withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

const SHADOW_DEPTH = 6;
const CARD_HEIGHT = 74;
const BORDER_RADIUS = 22;

function GlossOverlay() {
   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         <Svg style={StyleSheet.absoluteFill} viewBox="0 0 400 74" preserveAspectRatio="none">
            {/* Soft Top Curved Highlight */}
            <Path d="M0 0 Q 200 60 400 0 Z" fill="white" opacity={0.06} />

            {/* Shadow Shapes - Deepening the Gloss */}
            <Path d="M40 74 L100 74 L180 0 L120 0 Z" fill="black" opacity={0.04} />
            <Path d="M220 74 L260 74 L320 0 L280 0 Z" fill="black" opacity={0.03} />

            {/* Dynamic Reflection Highlights */}
            <Path d="M-60 74 L40 74 L140 0 L40 0 Z" fill="white" opacity={0.08} />
            <Path d="M120 74 L160 74 L250 0 L210 0 Z" fill="white" opacity={0.05} />
            <Path d="M290 74 L370 74 L440 0 L360 0 Z" fill="white" opacity={0.07} />

            {/* Sharp Secondary Top Rim */}
            <Path d="M0 0 L 400 0 L 400 2 L 0 2 Z" fill="white" opacity={0.15} />
         </Svg>
      </View>
   );
}

function LockedBadge() {
   return (
      <View style={styles.lockedBadge}>
         <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Path
               d="M12 17V14M7 10V8C7 5.24 9.24 3 12 3C14.76 3 17 5.24 17 8V10M7 10H17C18.1 10 19 10.9 19 12V18C19 19.1 18.1 20 17 20H7C5.9 20 5 19.1 5 18V12C5 10.9 5.9 10 7 10Z"
               stroke="white"
               strokeWidth={2.5}
               strokeLinecap="round"
               strokeLinejoin="round"
            />
         </Svg>
         <Text style={styles.lockedText}>LOCKED</Text>
      </View>
   );
}

interface QuestCardProps {
   label: string;
   icon: ReactNode;
   color: string;
   colorDark: string;
   status?: "READY" | "LOCKED" | "NEW";
   onPress?: () => void;
   enterDelay: number;
}

export function QuestCard({
   label,
   icon,
   color,
   colorDark,
   status = "READY",
   onPress,
   enterDelay,
}: QuestCardProps) {
   const translateY = useSharedValue(0);
   const isLocked = status === "LOCKED";

   const cardMoveStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = () => {
      if (isLocked) return;
      translateY.value = withTiming(SHADOW_DEPTH, { duration: 60 });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   };

   const handlePressOut = () => {
      translateY.value = withTiming(0, { duration: 120 });
   };

   return (
      <Animated.View
         entering={FadeInUp.delay(enterDelay)
            .duration(300)
            .easing(Easing.out(Easing.cubic))}
      >
         <Pressable
            onPress={!isLocked ? onPress : undefined}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={styles.cardWrapper}
         >
            {/* Colored Ledge using colorDark */}
            <View style={[styles.ledge, { backgroundColor: isLocked ? "#9E9E9E" : colorDark }]} />

            <Animated.View
               style={[
                  styles.card,
                  { backgroundColor: isLocked ? "#BDBDBD" : color },
                  cardMoveStyle,
               ]}
            >
               <GlossOverlay />
               <View style={styles.rimLight} />

               <View style={styles.iconWell}>{icon}</View>

               <View style={styles.textSection}>
                  <Text style={styles.label}>{label}</Text>
               </View>

               {isLocked && <LockedBadge />}
            </Animated.View>
         </Pressable>
      </Animated.View>
   );
}

// Legacy wrappers

export function ComingSoonCard(props: any) {
   return <QuestCard {...props} status="LOCKED" />;
}

const styles = StyleSheet.create({
   cardWrapper: {
      height: CARD_HEIGHT + SHADOW_DEPTH,
      marginBottom: spacing.sm,
   },
   pressWrapper: {
      flex: 1,
      overflow: "visible", // Allow ledge to be seen
   },
   ledge: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: CARD_HEIGHT,
      borderRadius: BORDER_RADIUS,
   },
   card: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: CARD_HEIGHT,
      borderRadius: BORDER_RADIUS,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: spacing.xl,
      gap: spacing.md,
      overflow: "hidden",
      borderWidth: 1.5,
      borderColor: "rgba(255, 255, 255, 0.25)",
   },
   rimLight: {
      position: "absolute",
      top: 0,
      left: BORDER_RADIUS,
      right: BORDER_RADIUS,
      height: 1,
      backgroundColor: "white",
      opacity: 0.4,
   },
   iconWell: {
      width: 50,
      height: 50,
      alignItems: "center",
      justifyContent: "center",
   },
   textSection: {
      flex: 1,
      justifyContent: "center",
   },
   label: {
      ...typography.bodyBold,
      fontSize: 20,
      color: "white",
      textTransform: "capitalize",
      letterSpacing: 0.2,
      textShadowColor: "rgba(0,0,0,0.15)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
   },
   lockedBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "rgba(0,0,0,0.15)",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 14,
      gap: 6,
   },
   lockedText: {
      ...typography.label,
      color: "white",
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.5,
   },
});
