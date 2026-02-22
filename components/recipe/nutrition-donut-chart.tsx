import { memo, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";

import { colors } from "@/constants/colors";
import { typography } from "@/constants/typography";
import { getMacroBalanceLabel } from "@/lib/utils/macro-balance-label";

interface NutritionDonutChartProps {
   caloriesKcal: number;
   proteinG: number;
   carbsG: number;
   fatG: number;
   size?: number;
   strokeWidth?: number;
}

interface ChartSegment {
   id: "protein" | "carbs" | "fat";
   label: string;
   grams: number;
   calories: number;
   color: string;
   colorDark: string;
}

interface ArcSegment {
   key: ChartSegment["id"];
   color: string;
   colorDark: string; // Added dark color for 3D base
   path: string;
   highlightPath?: string;
}

function polarToCartesian(
   centerX: number,
   centerY: number,
   radius: number,
   angleInDegrees: number,
) {
   const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;

   return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
   };
}

function describeArc(
   centerX: number,
   centerY: number,
   radius: number,
   startAngle: number,
   endAngle: number,
) {
   const start = polarToCartesian(centerX, centerY, radius, endAngle);
   const end = polarToCartesian(centerX, centerY, radius, startAngle);
   const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

   return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

export const NutritionDonutChart = memo(function NutritionDonutChart({
   caloriesKcal,
   proteinG,
   carbsG,
   fatG,
   size = 180,
   strokeWidth = 18,
}: NutritionDonutChartProps) {
   const segments = useMemo<readonly ChartSegment[]>(
      () => [
         {
            id: "protein",
            label: "Protein",
            grams: Math.max(proteinG, 0),
            calories: Math.max(proteinG, 0) * 4,
            color: "#64B5F6", // Soft blue
            colorDark: "#1565C0",
         },
         {
            id: "carbs",
            label: "Carbs",
            grams: Math.max(carbsG, 0),
            calories: Math.max(carbsG, 0) * 4,
            color: "#FFD54F", // Soft gold
            colorDark: "#F57F17",
         },
         {
            id: "fat",
            label: "Fat",
            grams: Math.max(fatG, 0),
            calories: Math.max(fatG, 0) * 9,
            color: "#FF8A65", // Burnt orange
            colorDark: "#D84315",
         },
      ],
      [carbsG, fatG, proteinG],
   );

   const totalMacroCalories = useMemo(
      () => segments.reduce((sum, segment) => sum + segment.calories, 0),
      [segments],
   );

   const macroBalanceLabel = useMemo(
      () =>
         getMacroBalanceLabel({
            proteinG,
            carbsG,
            fatG,
         }),
      [proteinG, carbsG, fatG],
   );

   // Gamified defaults: Add padding to prevent clipping of thick strokes
   const actualStrokeWidth = strokeWidth === 22 ? 28 : strokeWidth; // Default to chunkier stroke
   const padding = actualStrokeWidth * 0.4;
   const actualSize = size + padding * 2;
   const center = actualSize / 2;
   const radius = (actualSize - actualStrokeWidth) / 2;

   const chartSegments = useMemo<readonly ArcSegment[]>(() => {
      if (totalMacroCalories <= 0) {
         return [];
      }

      const gapAngle = 24;
      let angleCursor = -90;

      const arcs: ArcSegment[] = [];
      for (const segment of segments) {
         if (segment.calories <= 0) {
            continue;
         }

         const sweep = (segment.calories / totalMacroCalories) * 360;
         const startAngle = angleCursor + gapAngle / 2;
         const endAngle = angleCursor + sweep - gapAngle / 2;
         angleCursor += sweep;

         if (endAngle <= startAngle) {
            continue;
         }

         const segmentSweep = endAngle - startAngle;

         // Gamified Highlight: Shorter, brighter, placed closer to the inner edge
         const highlightInset = 2.0;
         const highlightSweep = Math.min(Math.max(segmentSweep * 0.25, 8), 20); // Shorter, harder gloss
         const highlightStart = startAngle + highlightInset;
         const highlightEnd = Math.min(highlightStart + highlightSweep, endAngle - highlightInset);
         // Offset radius slightly inwards to simulate a reflection on the curve
         const highlightPath =
            highlightEnd > highlightStart
               ? describeArc(
                    center,
                    center,
                    radius - actualStrokeWidth * 0.12,
                    highlightStart,
                    highlightEnd,
                 )
               : undefined;

         arcs.push({
            key: segment.id,
            color: segment.color,
            colorDark: segment.colorDark,
            path: describeArc(center, center, radius, startAngle, endAngle),
            highlightPath,
         });
      }

      return arcs;
   }, [segments, totalMacroCalories, center, radius, actualStrokeWidth]);

   return (
      <View style={styles.wrapper}>
         <View style={[styles.chartFrame, { width: actualSize, height: actualSize }]}>
            <Svg
               width={actualSize}
               height={actualSize}
               viewBox={`0 0 ${actualSize} ${actualSize}`}
               fill="none"
            >
               {/* Recessed Track Base */}
               <Circle
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={colors.borderLight}
                  strokeWidth={actualStrokeWidth}
                  fill="none"
               />
               {/* Inner Drop Shadow simulation on the track */}
               <Circle
                  cx={center}
                  cy={center}
                  r={radius + actualStrokeWidth * 0.4}
                  stroke="rgba(0,0,0,0.05)"
                  strokeWidth={actualStrokeWidth * 0.1}
                  fill="none"
               />

               {chartSegments.map(segment => (
                  <G key={segment.key}>
                     {/* 3D Base (Darker Color) */}
                     <Path
                        d={segment.path}
                        stroke={segment.colorDark}
                        strokeWidth={actualStrokeWidth}
                        strokeLinecap="round"
                        fill="none"
                     />
                     {/* 3D Top Tube (Main Color, slightly thinner) */}
                     <Path
                        d={segment.path}
                        stroke={segment.color}
                        strokeWidth={actualStrokeWidth * 0.8}
                        strokeLinecap="round"
                        fill="none"
                     />
                     {/* Hard ARC Gloss Highlight */}
                     {segment.highlightPath ? (
                        <Path
                           d={segment.highlightPath}
                           stroke="rgba(255,255,255,0.4)"
                           strokeWidth={actualStrokeWidth * 0.25}
                           strokeLinecap="round"
                           fill="none"
                        />
                     ) : null}
                  </G>
               ))}
            </Svg>

            <View style={[StyleSheet.absoluteFill, styles.centerOverlay]}>
               <View style={styles.centerTextContainer}>
                  <Text style={styles.centerSubtitle}>Macro Balance</Text>
                  <Text style={styles.centerTitle}>{macroBalanceLabel}</Text>
               </View>
            </View>
         </View>
      </View>
   );
});

NutritionDonutChart.displayName = "NutritionDonutChart";

const styles = StyleSheet.create({
   wrapper: {
      alignItems: "center",
      justifyContent: "center",
   },
   chartFrame: {
      alignItems: "center",
      justifyContent: "center",
   },
   centerOverlay: {
      alignItems: "center",
      justifyContent: "center",
      zIndex: 10,
   },
   centerTextContainer: {
      alignItems: "center",
      justifyContent: "center",
      gap: 0,
   },
   centerSubtitle: {
      ...typography.label,
      color: colors.textSecondary,
      fontWeight: "800",
      fontSize: 10,
      letterSpacing: 0.8,
      textTransform: "uppercase",
      opacity: 0.8,
   },
   centerTitle: {
      ...typography.h3,
      color: colors.textPrimary,
      fontWeight: "900",
      fontSize: 22,
      letterSpacing: -0.5,
   },
});
