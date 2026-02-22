import * as Haptics from "expo-haptics";
import { Image, type ImageSource } from "expo-image";
import React, { memo, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
   useAnimatedStyle,
   useSharedValue,
   withRepeat,
   withSequence,
   withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { FridgeFilledIcon, PlayArrowIcon, StarFilledIcon } from "@/components/cook/cook-icons";
import { MyChefIcon } from "@/components/ui/tab-icons/my-chef-icon";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface NarratorChatUIProps {
   badgeLabel: string;
   instruction: string;
   mascotSource: ImageSource | null;
   accentColor: string;
   mascotReactionToken?: number;
   flavorProgress?: number;
   textureProgress?: number;
   skillXpFeedback?: string | null;
   skillTip?: string;
   isLastStep: boolean;
   canGoNext: boolean;
   onNext: () => void;
   onFinishCooking: () => void;
   onToggleIngredients: () => void;
}

interface InventoryButtonProps {
   icon: ReactNode;
   color: string;
   ledgeColor: string;
   onPress: () => void;
   disabled?: boolean;
}

const narratorColorConfig = {
   textOnPrimary: "#4A2E1B",
   uiBorder: "#805030",
   badgeBackground: "#0bcfe0",
   bubbleBackground: "#FFF8E7",
   bubbleGloss: "rgba(255,255,255,0.7)",
   buttonGloss: "rgba(255,255,255,0.3)",
   buttonIcon: colors.textInverse,
   mascotIcon: colors.textAccent,
} as const;

const InventoryButton = memo(function InventoryButton({
   icon,
   color,
   ledgeColor,
   onPress,
   disabled = false,
}: InventoryButtonProps) {
   const translateY = useSharedValue(0);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   const handlePressIn = useCallback(() => {
      if (disabled) return;
      translateY.value = withTiming(4, { duration: 60 });
      if (Platform.OS !== "web") {
         void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
   }, [disabled, translateY]);

   const handlePressOut = useCallback(() => {
      if (disabled) return;
      translateY.value = withTiming(0, { duration: 120 });
   }, [disabled, translateY]);

   return (
      <Pressable
         onPress={onPress}
         disabled={disabled}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         style={[styles.invButtonWrapper, disabled && styles.invButtonWrapperDisabled]}
      >
         <View style={[styles.invButtonLedge, { backgroundColor: ledgeColor }]} />
         <Animated.View style={[styles.invButtonBody, { backgroundColor: color }, animatedStyle]}>
            <View style={styles.invButtonGloss} />
            {icon}
         </Animated.View>
      </Pressable>
   );
});

function NarratorChatUIComponent({
   badgeLabel,
   instruction,
   mascotSource,
   mascotReactionToken = 0,
   flavorProgress = 0,
   textureProgress = 0,
   skillXpFeedback,
   skillTip,
   isLastStep,
   canGoNext,
   onNext,
   onFinishCooking,
   onToggleIngredients,
}: NarratorChatUIProps) {
   const safeBadgeLabel = badgeLabel || "Cooking";
   const safeInstruction = instruction?.trim() || "Ready when you are. Let's cook!";

   const [canScrollUp, setCanScrollUp] = useState(false);
   const [canScrollDown, setCanScrollDown] = useState(false);
   const scrollMetricsRef = useRef({ offset: 0, layout: 0, content: 0 });
   const normalizedFlavorProgress = Math.max(0, Math.min(1, flavorProgress));
   const normalizedTextureProgress = Math.max(0, Math.min(1, textureProgress));
   const hasSkillXpFeedback = Boolean(skillXpFeedback && skillXpFeedback.trim().length > 0);
   const normalizedSkillTip = skillTip?.trim();

   const mascotScale = useSharedValue(1);
   const mascotRotate = useSharedValue(0);

   useEffect(() => {
      if (mascotReactionToken <= 0) {
         return;
      }

      mascotScale.value = withSequence(withTiming(1.08, { duration: 90 }), withTiming(1, { duration: 170 }));
      mascotRotate.value = withSequence(
         withTiming(-4, { duration: 90 }),
         withTiming(3, { duration: 90 }),
         withTiming(0, { duration: 110 }),
      );
   }, [mascotReactionToken, mascotRotate, mascotScale]);

   const mascotAnimatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: mascotScale.value }, { rotate: `${mascotRotate.value}deg` }],
   }));

   const updateScrollState = useCallback(() => {
      const { offset, layout, content } = scrollMetricsRef.current;
      if (layout === 0 || content === 0) return;
      const canUp = offset > 1;
      const canDown = layout + offset < content - 1;
      setCanScrollUp(canUp);
      setCanScrollDown(canDown);
   }, []);

   const handleScroll = useCallback(
      (e: any) => {
         scrollMetricsRef.current.offset = e.nativeEvent.contentOffset.y;
         updateScrollState();
      },
      [updateScrollState],
   );

   const handleLayout = useCallback(
      (e: any) => {
         scrollMetricsRef.current.layout = e.nativeEvent.layout.height;
         updateScrollState();
      },
      [updateScrollState],
   );

   const handleContentSizeChange = useCallback(
      (_w: number, h: number) => {
         scrollMetricsRef.current.content = h;
         updateScrollState();
      },
      [updateScrollState],
   );

   return (
      <View style={styles.container}>
         <View style={styles.hStack}>
            <Animated.View style={[styles.mascotContainer, mascotAnimatedStyle]}>
               {mascotSource ? (
                  <Image source={mascotSource} style={styles.mascotAvatar} contentFit="contain" />
               ) : (
                  <View style={[styles.mascotAvatar, styles.defaultMascot]}>
                     <MyChefIcon size={32} focused={true} color={narratorColorConfig.mascotIcon} />
                  </View>
               )}
            </Animated.View>

            <View style={styles.bubbleArea}>
               <View style={styles.nameBadge}>
                  <Text style={styles.nameBadgeText}>{safeBadgeLabel}</Text>
               </View>

               <View style={styles.bubbleWrapper}>
                  <View style={styles.glossOverlay} />

                  {canScrollUp && <ScrollIndicator direction="up" />}

                  <ScrollView
                     style={styles.bubbleScroll}
                     contentContainerStyle={styles.bubbleScrollContent}
                     showsVerticalScrollIndicator={false}
                     nestedScrollEnabled={Platform.OS === "android"}
                     onScroll={handleScroll}
                     onLayout={handleLayout}
                     onContentSizeChange={handleContentSizeChange}
                     scrollEventThrottle={16}
                  >
                     <Text style={styles.instructionText}>{safeInstruction}</Text>
                  </ScrollView>

                  {canScrollDown && <ScrollIndicator direction="down" />}

                  <View style={styles.tailSquare} />
               </View>
            </View>

            <View style={styles.inventoryArea}>
               <InventoryButton
                  icon={<FridgeFilledIcon size={22} color={narratorColorConfig.buttonIcon} />}
                  color="#EAB308"
                  ledgeColor="#A16207"
                  onPress={onToggleIngredients}
                  disabled={false}
               />

               {isLastStep ? (
                  <InventoryButton
                     icon={<StarFilledIcon size={24} color={narratorColorConfig.buttonIcon} />}
                     color="#10B981"
                     ledgeColor="#047857"
                     onPress={onFinishCooking}
                     disabled={false}
                  />
               ) : (
                  <InventoryButton
                     icon={<PlayArrowIcon size={22} color={narratorColorConfig.buttonIcon} />}
                     color="#3B82F6"
                     ledgeColor="#1D4ED8"
                     onPress={onNext}
                     disabled={!canGoNext}
                  />
               )}
            </View>
         </View>

         <View style={styles.bottomStatusSection}>
            <View style={styles.statusStrip}>
               <View style={styles.progressRow}>
                  <Text style={styles.progressLabel}>Flavor Build</Text>
                  <Text style={styles.progressValue}>{Math.round(normalizedFlavorProgress * 100)}%</Text>
               </View>
               <View style={styles.progressTrack}>
                  <View
                     style={[
                        styles.progressFill,
                        { width: `${Math.round(normalizedFlavorProgress * 100)}%` },
                     ]}
                  />
               </View>

               <View style={styles.progressRow}>
                  <Text style={styles.progressLabel}>Texture Progress</Text>
                  <Text style={styles.progressValue}>{Math.round(normalizedTextureProgress * 100)}%</Text>
               </View>
               <View style={styles.progressTrack}>
                  <View
                     style={[
                        styles.progressFill,
                        { width: `${Math.round(normalizedTextureProgress * 100)}%` },
                     ]}
                  />
               </View>

               {hasSkillXpFeedback ? (
                  <Text style={styles.skillFeedback}>{skillXpFeedback}</Text>
               ) : null}
            </View>

            {normalizedSkillTip ? (
               <View style={styles.skillTipPanel}>
                  <Text style={styles.skillTipLabel}>Skill Tip</Text>
                  <Text style={styles.skillTipText}>{normalizedSkillTip}</Text>
               </View>
            ) : null}
         </View>
      </View>
   );
}

function ScrollIndicator({ direction }: { direction: "up" | "down" }) {
   const translateY = useSharedValue(0);

   React.useEffect(() => {
      translateY.value = withRepeat(
         withSequence(
            withTiming(direction === "up" ? -3 : 3, { duration: 400 }),
            withTiming(0, { duration: 400 }),
         ),
         -1,
         true,
      );
   }, [direction, translateY]);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
   }));

   return (
      <Animated.View
         style={[
            styles.scrollIndicator,
            direction === "up" ? styles.scrollIndicatorUp : styles.scrollIndicatorDown,
            animatedStyle,
         ]}
      >
         <Svg width={14} height={8} viewBox="0 0 14 8" fill="none">
            {direction === "up" ? (
               <Path d="M7 0L14 8H0L7 0Z" fill={narratorColorConfig.uiBorder} opacity={0.6} />
            ) : (
               <Path d="M7 8L0 0H14L7 8Z" fill={narratorColorConfig.uiBorder} opacity={0.6} />
            )}
         </Svg>
      </Animated.View>
   );
}

export const NarratorChatUI = memo(NarratorChatUIComponent);

const styles = StyleSheet.create({
   container: {
      paddingHorizontal: spacing.sm,
      paddingBottom: spacing.lg,
      paddingTop: spacing.xxl,
      justifyContent: "flex-end",
   },
   hStack: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
   },
   mascotContainer: {
      width: 60,
      height: 60,
      marginBottom: 0,
      zIndex: 10,
   },
   mascotAvatar: {
      flex: 1,
      width: "100%",
      height: "100%",
   },
   defaultMascot: {
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 35,
      backgroundColor: narratorColorConfig.bubbleBackground,
      borderWidth: 4,
      borderColor: narratorColorConfig.uiBorder,
   },
   bubbleArea: {
      flex: 1,
      marginLeft: 4,
      marginRight: spacing.md,
      position: "relative",
   },
   nameBadge: {
      position: "absolute",
      top: -16,
      left: 12,
      backgroundColor: narratorColorConfig.badgeBackground,
      borderWidth: 3,
      borderColor: narratorColorConfig.uiBorder,
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 2,
      zIndex: 3,
   },
   nameBadgeText: {
      ...typography.label,
      color: colors.textInverse,
      fontWeight: "900",
      fontSize: 12,
      textShadowColor: narratorColorConfig.uiBorder,
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 0,
   },
   bubbleWrapper: {
      backgroundColor: narratorColorConfig.bubbleBackground,
      borderRadius: 16,
      borderWidth: 3,
      borderColor: narratorColorConfig.uiBorder,
      borderBottomWidth: 6,
      padding: spacing.md,
      paddingTop: spacing.lg,
      paddingBottom: spacing.lg,
      height: 140,
      zIndex: 1,
   },
   glossOverlay: {
      position: "absolute",
      top: 3,
      left: 3,
      right: 3,
      height: "35%",
      backgroundColor: narratorColorConfig.bubbleGloss,
      borderRadius: 10,
      pointerEvents: "none",
      zIndex: 0,
   },
   bubbleScroll: {
      flex: 1,
      zIndex: 2,
   },
   bubbleScrollContent: {
      paddingBottom: spacing.sm,
   },
   scrollIndicator: {
      position: "absolute",
      left: 0,
      right: 0,
      alignItems: "center",
      zIndex: 10,
      pointerEvents: "none",
   },
   scrollIndicatorUp: {
      top: spacing.sm,
   },
   scrollIndicatorDown: {
      bottom: spacing.sm,
   },
   instructionText: {
      ...typography.body,
      fontSize: 15,
      lineHeight: 22,
      color: narratorColorConfig.textOnPrimary,
      fontWeight: "700",
   },
   tailSquare: {
      position: "absolute",
      left: -5,
      bottom: 20,
      width: 14,
      height: 14,
      backgroundColor: narratorColorConfig.bubbleBackground,
      borderLeftWidth: 3,
      borderBottomWidth: 3,
      borderColor: narratorColorConfig.uiBorder,
      transform: [{ rotate: "45deg" }],
      zIndex: 3,
   },
   inventoryArea: {
      flexDirection: "column",
      gap: spacing.sm,
      justifyContent: "flex-end",
   },
   invButtonWrapper: {
      width: 46,
      height: 46,
   },
   invButtonWrapperDisabled: {
      opacity: 0.6,
   },
   invButtonLedge: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: 42,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: narratorColorConfig.uiBorder,
   },
   invButtonBody: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 42,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: narratorColorConfig.uiBorder,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
   },
   invButtonGloss: {
      position: "absolute",
      top: 2,
      left: 2,
      right: 2,
      height: "40%",
      backgroundColor: narratorColorConfig.buttonGloss,
      borderRadius: 6,
   },
   bottomStatusSection: {
      marginTop: spacing.sm,
      gap: spacing.xs,
   },
   statusStrip: {
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#E1C8AB",
      backgroundColor: "#FFF5E9",
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      gap: 6,
   },
   progressRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
   },
   progressLabel: {
      ...typography.label,
      color: "#6B4B33",
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.2,
   },
   progressValue: {
      ...typography.label,
      color: "#7A5B40",
      fontSize: 11,
      fontWeight: "700",
   },
   progressTrack: {
      height: 5,
      borderRadius: 999,
      backgroundColor: "#EEDFC9",
      overflow: "hidden",
      marginBottom: 2,
   },
   progressFill: {
      height: "100%",
      backgroundColor: "#C98A4A",
      borderRadius: 999,
   },
   skillFeedback: {
      ...typography.caption,
      color: "#7B5E40",
      fontSize: 11,
      fontWeight: "700",
      textAlign: "right",
   },
   skillTipPanel: {
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#E8D5B8",
      backgroundColor: "#FFFAF1",
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      gap: 2,
   },
   skillTipLabel: {
      ...typography.caption,
      color: "#7A5B3A",
      fontSize: 11,
      fontWeight: "700",
   },
   skillTipText: {
      ...typography.caption,
      color: "#6D4F33",
      fontSize: 12,
      lineHeight: 17,
   },
});
