import { IconSymbol, type IconSymbolName } from "@/components/ui/icon-symbol";
import { memo, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

import { NutritionDonutChart } from "@/components/recipe/nutrition-donut-chart";
import { ChunkyBadge } from "@/components/ui/chunky";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import type { Doc } from "@/convex/_generated/dataModel";

type DisplayBasis = "serving" | "total";
type RecipeNutrition = NonNullable<Doc<"recipes">["nutrition"]>;
type NutritionTotals = RecipeNutrition["totals"];

interface NutritionSectionProps {
   nutrition: RecipeNutrition | null | undefined;
   baseServings: number;
   currentServings: number;
   loading: boolean;
   errorMessage?: string | null;
}

interface MetricDefinition {
   key: keyof NutritionTotals;
   label: string;
   unit: "kcal" | "g" | "mg";
   color: string;
   icon: IconSymbolName;
}

const METRICS: readonly MetricDefinition[] = [
   { key: "proteinG", label: "Protein", unit: "g", color: colors.blue, icon: "protein" },
   { key: "carbsG", label: "Carbs", unit: "g", color: colors.gold, icon: "carbs" },
   { key: "fatG", label: "Fat", unit: "g", color: colors.coral, icon: "fat" },
   { key: "fiberG", label: "Fiber", unit: "g", color: colors.green, icon: "fiber" },
   { key: "sugarG", label: "Sugar", unit: "g", color: colors.purple, icon: "sugar" },
   { key: "sodiumMg", label: "Sodium", unit: "mg", color: colors.grey, icon: "sodium" },
];

function scaleTotals(totals: NutritionTotals, factor: number): NutritionTotals {
   return {
      caloriesKcal: totals.caloriesKcal * factor,
      proteinG: totals.proteinG * factor,
      carbsG: totals.carbsG * factor,
      fatG: totals.fatG * factor,
      fiberG: totals.fiberG * factor,
      sugarG: totals.sugarG * factor,
      sodiumMg: totals.sodiumMg * factor,
   };
}

function formatMetric(value: number, unit: "kcal" | "g" | "mg"): string {
   if (unit === "kcal" || unit === "mg") {
      return `${Math.round(value)} ${unit}`;
   }

   const rounded = Math.round(value * 10) / 10;
   const display = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
   return `${display} ${unit}`;
}

function ChunkyPillToggle({
   basis,
   onChange,
}: {
   basis: DisplayBasis;
   onChange: (b: DisplayBasis) => void;
}) {
   return (
      <View style={styles.toggleTrack}>
         {/* Indicator Layer - Flex-based for perfect alignment */}
         <View style={styles.toggleIndicatorLayer}>
            {basis === "total" && <View style={styles.toggleSpacer} />}
            <View style={styles.toggleIndicatorBody} />
            {basis === "serving" && <View style={styles.toggleSpacer} />}
         </View>

         {/* Content Layer */}
         <Pressable onPress={() => onChange("serving")} style={styles.toggleOption}>
            <Text style={[styles.toggleText, basis === "serving" && styles.toggleTextActive]}>
               Per Serving
            </Text>
         </Pressable>
         <Pressable onPress={() => onChange("total")} style={styles.toggleOption}>
            <Text style={[styles.toggleText, basis === "total" && styles.toggleTextActive]}>
               Total
            </Text>
         </Pressable>
      </View>
   );
}

function HeroEnergyStat({ calories }: { calories: number }) {
   return (
      <View style={styles.heroEnergyBody}>
         <View style={styles.heroEnergyShimmer} />
         <View style={styles.heroEnergyContent}>
            <View style={styles.heroEnergyIconContainer}>
               <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                  {/* Standard Material Design 'Whatshot' Fire Icon */}
                  <Path
                     d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"
                     fill={colors.coral}
                  />
               </Svg>
            </View>
            <View>
               <View style={styles.heroEnergyValueRow}>
                  <Text style={styles.heroEnergyValue}>{Math.round(calories)}</Text>
                  <Text style={styles.heroEnergyUnit}>kcal</Text>
               </View>
            </View>
         </View>
      </View>
   );
}

function NutrientCardShimmer() {
   return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
         <Svg width="100%" height="100%" viewBox="0 0 120 100" preserveAspectRatio="none">
            {/* Top gloss band */}
            <Rect x="0" y="0" width="120" height="14" fill="white" opacity="0.08" />
            {/* Primary diagonal sheen */}
            <Path d="M-20 98 L26 -12 L58 -12 L12 98 Z" fill="white" opacity="0.18" />
            {/* Secondary softer sheen */}
            <Path d="M24 106 L58 24 L78 24 L44 106 Z" fill="white" opacity="0.1" />
            {/* Crisp rim highlight for card polish */}
            <Path d="M0 0 L120 0 L120 2 L0 10 Z" fill="white" opacity="0.12" />
         </Svg>
      </View>
   );
}

function NutrientItemTile({ metric, value }: { metric: MetricDefinition; value: number }) {
   return (
      <View style={styles.itemTileContainer}>
         {/* Main Themed Card Body */}
         <View
            style={[
               styles.itemTileBody,
               { backgroundColor: metric.color, borderColor: metric.color },
            ]}
         >
            {/* Diagonal Shimmer Background */}
            <NutrientCardShimmer />

            <View style={styles.itemTileHeader}>
               <Text style={styles.itemTileHeaderText}>{metric.label.toUpperCase()}</Text>
            </View>

            {/* White Inset Content Box */}
            <View style={styles.itemTileContentBox}>
               <IconSymbol name={metric.icon} size={20} color={metric.color} />
               <View style={styles.itemTileValueWrap}>
                  <Text style={[styles.itemTileValue, { color: metric.color }]}>
                     {formatMetric(value, metric.unit)}
                  </Text>
               </View>
            </View>
         </View>
      </View>
   );
}

export const NutritionSection = memo(function NutritionSection({
   nutrition,
   baseServings,
   currentServings,
   loading,
   errorMessage,
}: NutritionSectionProps) {
   const [basis, setBasis] = useState<DisplayBasis>("serving");

   const displayTotals = useMemo(() => {
      if (!nutrition) {
         return null;
      }

      const safeBaseServings = baseServings > 0 ? baseServings : 1;
      const safeCurrentServings = currentServings > 0 ? currentServings : 1;
      const perServingTotals = scaleTotals(nutrition.totals, 1 / safeBaseServings);

      if (basis === "serving") {
         return perServingTotals;
      }

      return scaleTotals(perServingTotals, safeCurrentServings);
   }, [baseServings, basis, currentServings, nutrition]);

   const confColors = useMemo(() => {
      if (!nutrition) return { color: colors.border, ledge: colors.border };
      switch (nutrition.confidenceLabel) {
         case "high":
            return { color: colors.green, ledge: colors.greenDark };
         case "medium":
            return { color: colors.gold, ledge: colors.goldDark };
         case "low":
         default:
            return { color: colors.coral, ledge: colors.coralDark };
      }
   }, [nutrition]);

   return (
      <View style={styles.container}>
         <View style={styles.headerRow}>
            <Text style={styles.title}>Nutrition</Text>
            {nutrition ? (
               <ChunkyBadge
                  label={nutrition.confidenceLabel}
                  color={confColors.color}
                  ledgeColor={confColors.ledge}
                  size="sm"
               />
            ) : null}
         </View>

         <ChunkyPillToggle basis={basis} onChange={setBasis} />

         {displayTotals ? (
            <>
               <HeroEnergyStat calories={displayTotals.caloriesKcal} />

               <View style={styles.chartWrapper}>
                  <NutritionDonutChart
                     caloriesKcal={displayTotals.caloriesKcal}
                     proteinG={displayTotals.proteinG}
                     carbsG={displayTotals.carbsG}
                     fatG={displayTotals.fatG}
                  />
               </View>

               <View style={styles.metricsGrid}>
                  {METRICS.map(metric => (
                     <NutrientItemTile
                        key={metric.key}
                        metric={metric}
                        value={displayTotals[metric.key]}
                     />
                  ))}
               </View>

               <Text style={styles.metaText}>
                  Values are estimated from parsed ingredient amounts and standardized food data.
               </Text>
            </>
         ) : (
            <View style={styles.placeholderCard}>
               <Text style={styles.placeholderTitle}>
                  {loading ? "Calculating nutrition..." : "Nutrition unavailable"}
               </Text>
               <Text style={styles.placeholderDescription}>
                  {loading
                     ? "Crunching ingredient amounts to estimate calories and macros."
                     : "Unable to estimate nutrition for this recipe right now."}
               </Text>
            </View>
         )}

         {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
      </View>
   );
});

NutritionSection.displayName = "NutritionSection";

const styles = StyleSheet.create({
   container: {
      gap: spacing.md,
   },
   chartWrapper: {
      marginVertical: spacing.md,
   },
   headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
      marginBottom: spacing.xs,
   },
   title: {
      ...typography.h3,
      color: colors.textPrimary,
      fontWeight: "900",
   },

   // Toggle Styles
   toggleTrack: {
      height: 48,
      borderRadius: 24,
      backgroundColor: "#F2F4F7",
      padding: 4,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 2,
      borderColor: "#E3E7EE",
   },
   toggleOption: {
      flex: 1,
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
   },
   toggleSpacer: {
      flex: 1,
   },
   toggleOptionActive: {},
   toggleText: {
      ...typography.label,
      color: colors.textSecondary,
      fontWeight: "800",
   },
   toggleTextActive: {
      color: colors.textPrimary,
   },
   toggleIndicatorLayer: {
      ...StyleSheet.absoluteFillObject,
      flexDirection: "row",
      padding: 4,
   },
   toggleIndicatorBody: {
      flex: 1,
      backgroundColor: "#FFFFFF",
      borderRadius: 20,
      borderWidth: 2,
      borderColor: "#DFE3EA",
   },

   // Hero Energy Stat Styles
   heroEnergyBody: {
      height: 72,
      backgroundColor: colors.coral, // Flame Orange/Coral
      borderRadius: 18,
      overflow: "hidden",
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.4)",
      marginVertical: spacing.xs,
   },
   heroEnergyShimmer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: "50%",
      backgroundColor: "rgba(255,255,255,0.15)", // Subtle semi-transparent gloss
   },
   heroEnergyContent: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: spacing.lg,
      gap: spacing.md,
   },
   heroEnergyIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.95)",
      alignItems: "center",
      justifyContent: "center",
   },
   heroEnergyLabel: {
      fontSize: 10,
      fontWeight: "900",
      color: "rgba(255,255,255,0.95)",
      letterSpacing: 1,
   },
   heroEnergyValueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 4,
   },
   heroEnergyValue: {
      fontSize: 32,
      fontWeight: "900",
      color: "white",
      letterSpacing: -1,
   },
   heroEnergyUnit: {
      fontSize: 14,
      fontWeight: "800",
      color: "white",
      opacity: 0.9,
   },

   // Item Tile Styles
   metricsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: spacing.md,
      marginTop: spacing.sm,
   },
   itemTileContainer: {
      width: "48.5%",
      height: 94, // Increased for taller layout
   },
   itemTileBody: {
      flex: 1,
      borderRadius: 20,
      borderWidth: 1,
      overflow: "hidden",
      padding: 2,
   },
   itemTileHeader: {
      height: 24,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
   },
   itemTileHeaderText: {
      fontSize: 11,
      fontWeight: "900",
      color: "white",
      letterSpacing: 0.8,
   },
   itemTileContentBox: {
      flex: 1,
      backgroundColor: "#FFFFFF",
      borderRadius: 18,
      marginTop: 2,
      alignItems: "center",
      justifyContent: "center",
      gap: 1,
      paddingVertical: 2,
      zIndex: 3,
   },
   itemTileValueWrap: {
      width: "100%",
      alignItems: "center",
      justifyContent: "center",
   },
   itemTileValue: {
      fontSize: 20,
      fontWeight: "900",
      letterSpacing: -0.5,
      lineHeight: 22,
      textAlign: "center",
      includeFontPadding: false,
      textAlignVertical: "center",
      transform: [{ translateY: -1 }],
   },

   // Placeholder & Meta
   placeholderCard: {
      borderRadius: 24,
      borderWidth: 2,
      borderColor: "#E3E7EE",
      backgroundColor: "#F8FAFC",
      padding: spacing.lg,
      gap: spacing.xs,
      borderStyle: "dashed",
   },
   placeholderTitle: {
      ...typography.bodyBold,
      color: colors.textSecondary,
   },
   placeholderDescription: {
      ...typography.caption,
      color: colors.textSecondary,
      opacity: 0.7,
   },
   metaText: {
      ...typography.caption,
      color: colors.textSecondary,
      lineHeight: 18,
      textAlign: "center",
      marginTop: spacing.sm,
   },
   errorText: {
      ...typography.caption,
      color: colors.error,
      marginTop: spacing.xs,
      textAlign: "center",
   },
});
