import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { MascotNudgeHost } from "@/components/mascot/mascot-nudge-host";
import { GamifiedBookmarkButton } from "@/components/recipe/detail/primitives/gamified-bookmark-button";
import {
   StarIcon,
   TimerIcon,
   YieldIcon,
} from "@/components/recipe/detail/primitives/recipe-detail-icons";
import { GlossOverlay, SourceIcon } from "@/components/ui/chunky";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Doc } from "@/convex/_generated/dataModel";
import type { MascotNudge } from "@/lib/mascot/types";
import { formatTime } from "@/lib/utils/format-time";

type RecipeDoc = Doc<"recipes">;

interface RecipeDetailDashboardHUDProps {
   title: string;
   source: RecipeDoc["source"];
   sourceHost: string | null;
   difficulty: RecipeDoc["difficulty"];
   cookTimeMinutes: number;
   displayServings: number;
   xpEstimate: number;
   hasAssignedCookbooks: boolean;
   onBookmarkPress: () => void;
   heroNudge: MascotNudge | null;
   isMascotNudgesEnabled: boolean;
   onHeroNudgePress: () => void;
}

export function WavyTopMask({ color = "#FFFAF5" }: { color?: string }) {
   return (
      <View style={styles.wavyMaskContainer}>
         <Svg height={30} width="100%" viewBox="0 0 1440 120" preserveAspectRatio="none">
            <Path
               d="M0,64L80,74.7C160,85,320,107,480,106.7C640,107,800,85,960,69.3C1120,53,1280,43,1360,37.3L1440,32L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"
               fill={color}
            />
         </Svg>
      </View>
   );
}

function InfoChip({ icon, label }: { icon: React.ReactNode; label: string }) {
   return (
      <View style={styles.infoChipContainer}>
         {icon}
         <Text style={styles.infoChipText}>{label}</Text>
      </View>
   );
}

export const RecipeDetailDashboardHUD = memo(function RecipeDetailDashboardHUD({
   title,
   source,
   sourceHost,
   difficulty,
   cookTimeMinutes,
   displayServings,
   xpEstimate,
   hasAssignedCookbooks,
   onBookmarkPress,
   heroNudge,
   isMascotNudgesEnabled,
   onHeroNudgePress,
}: RecipeDetailDashboardHUDProps) {
   return (
      <Animated.View entering={FadeInDown.duration(500).delay(100)} style={styles.hudContainer}>
         {/* Main HUD Pill */}
         <View style={styles.hudPillWrapper}>
            <View>
               <GlossOverlay variant="header" />

               {/* Top Bar: Title & Bookmark */}
               <View style={styles.hudTopBar}>
                  <View style={styles.titleContainer}>
                     <Text style={styles.hudTitle}>{title}</Text>
                     <View style={styles.sourceContainer}>
                        <SourceIcon source={source} />
                        {sourceHost ? (
                           <Text style={styles.hudSourceText}>via {sourceHost}</Text>
                        ) : null}
                     </View>
                  </View>
                  <GamifiedBookmarkButton active={hasAssignedCookbooks} onPress={onBookmarkPress} />
               </View>

               {/* Divider */}
               <View style={styles.hudDivider} />

               {/* Bottom Bar: Info Chips */}
               <View style={styles.hudStatsBar}>
                  <InfoChip
                     icon={<TimerIcon size={14} color="#C89E46" />}
                     label={formatTime(cookTimeMinutes)}
                  />
                  <View style={styles.infoChipDivider} />
                  <InfoChip
                     icon={<YieldIcon size={14} color="#689773" />}
                     label={`${displayServings} servings`}
                  />
                  <View style={styles.infoChipDivider} />
                  <InfoChip
                     icon={<StarIcon size={14} color="#D27D5D" />}
                     label={
                        difficulty === "easy"
                           ? "Beginner"
                           : difficulty === "hard"
                             ? "Advanced"
                             : "Intermediate"
                     }
                  />
               </View>
            </View>
         </View>

         {/* Mascot Nudge attached to the bottom of the HUD */}
         {heroNudge ? (
            <View style={styles.hudNudgeContainer}>
               <MascotNudgeHost
                  nudge={heroNudge}
                  enabled={isMascotNudgesEnabled}
                  onPress={isMascotNudgesEnabled ? onHeroNudgePress : undefined}
                  reserveHeight={86}
               />
            </View>
         ) : null}
      </Animated.View>
   );
});

const styles = StyleSheet.create({
   wavyMaskContainer: {
      position: "absolute",
      top: -29,
      left: 0,
      right: 0,
      height: 30,
      zIndex: 10,
   },
   hudContainer: {
      marginTop: spacing.xl,
      zIndex: 20,
   },
   hudPillWrapper: {
      position: "relative",
   },

   hudTopBar: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: spacing.sm,
   },
   titleContainer: {
      flex: 1,
   },
   hudTitle: {
      ...typography.h2,
      color: "#4A2E1B",
      fontSize: 26,
      lineHeight: 30,
      fontWeight: "900",
      letterSpacing: -0.5,
      marginBottom: 4,
   },
   sourceContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
   },
   hudSourceText: {
      ...typography.caption,
      color: colors.textSecondary,
      fontWeight: "700",
   },
   hudDivider: {
      height: 2,
      backgroundColor: "rgba(74, 46, 27, 0.1)",
      marginVertical: spacing.md,
      borderRadius: 1,
   },
   hudStatsBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: spacing.sm,
   },
   infoChipContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 2,
   },
   infoChipText: {
      ...typography.label,
      color: colors.textSecondary,
      fontWeight: "700",
      fontSize: 13,
   },
   infoChipDivider: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
   },
   hudNudgeContainer: {
      marginTop: spacing.md,
      marginHorizontal: spacing.sm,
   },
});
