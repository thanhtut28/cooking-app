import { IconSymbol, type IconSymbolName } from "@/components/ui/icon-symbol";
import { memo, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { NutritionDonutChart } from "@/components/recipe/nutrition-donut-chart";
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
   colorDark: string;
   icon: IconSymbolName;
}

const METRICS: readonly MetricDefinition[] = [
   {
      key: "proteinG",
      label: "Protein",
      unit: "g",
      color: "#64B5F6", // Soft blue
      colorDark: "#1565C0",
      icon: "protein",
   },
   {
      key: "carbsG",
      label: "Carbs",
      unit: "g",
      color: "#FFD54F", // Soft gold
      colorDark: "#F57F17",
      icon: "carbs",
   },
   {
      key: "fatG",
      label: "Fat",
      unit: "g",
      color: "#FF8A65", // Burnt orange
      colorDark: "#D84315",
      icon: "fat",
   },
   {
      key: "fiberG",
      label: "Fiber",
      unit: "g",
      color: "#81C784", // Sage green
      colorDark: "#2E7D32",
      icon: "fiber",
   },
   {
      key: "sugarG",
      label: "Sugar",
      unit: "g",
      color: "#9575CD", // Muted purple
      colorDark: "#4527A0",
      icon: "sugar",
   },
   {
      key: "sodiumMg",
      label: "Sodium",
      unit: "mg",
      color: "#B0BEC5", // Blue grey
      colorDark: "#455A64",
      icon: "sodium",
   },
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
         <View style={styles.heroEnergyGloss} />
         <View style={styles.heroEnergyContent}>
            <View style={styles.heroEnergyIconContainer}>
               <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                  <Path
                     d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"
                     fill="#FF8A65"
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

function NutrientItemTile({ metric, value }: { metric: MetricDefinition; value: number }) {
   return (
      <View style={styles.itemTileContainer}>
         {/* Main Themed Card Body */}
         <View
            style={[
               styles.itemTileBody,
               { backgroundColor: metric.color, borderColor: metric.colorDark },
            ]}
         >
            <View style={styles.itemTileHeader}>
               <Text style={styles.itemTileHeaderText}>{metric.label.toUpperCase()}</Text>
            </View>

            {/* White Inset Content Box */}
            <View style={[styles.itemTileContentBox, { borderColor: metric.colorDark }]}>
               <IconSymbol name={metric.icon} size={20} color={metric.color} />
               <View style={styles.itemTileValueWrap}>
                  <Text style={[styles.itemTileValue, { color: metric.colorDark }]}>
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

   return (
      <View style={styles.container}>
         <View style={styles.headerRow}>
            <Text style={styles.title}>Nutrition</Text>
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
      height: 54,
      borderRadius: 18,
      backgroundColor: colors.surface,
      padding: 4,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 3,
      borderColor: colors.border,
      borderBottomWidth: 5,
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
      borderRadius: 14,
      borderWidth: 3,
      borderColor: colors.border,
      borderBottomWidth: 5,
   },

   // Hero Energy Stat Styles
   heroEnergyBody: {
      height: 74,
      backgroundColor: "#FF8A65", // Burnt orange
      borderRadius: 18,
      borderWidth: 3,
      borderColor: "#D84315",
      borderBottomWidth: 6,
      marginVertical: spacing.xs,
   },
   heroEnergyGloss: {
      position: "absolute",
      top: 3,
      left: 3,
      right: 3,
      height: "35%",
      backgroundColor: "rgba(255,255,255,0.25)",
      borderRadius: 12,
      pointerEvents: "none",
      zIndex: 1,
   },
   heroEnergyContent: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: spacing.lg,
      gap: spacing.md,
      zIndex: 2,
   },
   heroEnergyIconContainer: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,0.95)",
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: "#D84315",
      borderBottomWidth: 4,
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
      gap: 5,
   },
   heroEnergyValue: {
      fontSize: 32,
      fontWeight: "900",
      color: "white",
      letterSpacing: -1,
      textShadowColor: "#D84315",
      textShadowOffset: { width: 0, height: 2 },
      textShadowRadius: 0,
   },
   heroEnergyUnit: {
      fontSize: 15,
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
      height: 98,
   },
   itemTileBody: {
      flex: 1,
      borderRadius: 18,
      borderWidth: 2,
      borderBottomWidth: 3,
      padding: 3,
   },
   itemTileHeader: {
      height: 24,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
   },
   itemTileHeaderText: {
      fontSize: 12,
      fontWeight: "900",
      color: "white",
      letterSpacing: 0.8,
      textShadowColor: "rgba(0,0,0,0.15)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 0,
   },
   itemTileContentBox: {
      flex: 1,
      backgroundColor: "#FFFFFF",
      borderRadius: 12,
      marginTop: 2,
      alignItems: "center",
      justifyContent: "center",
      gap: 1,
      paddingVertical: 2,
      zIndex: 3,
      borderWidth: 2,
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
