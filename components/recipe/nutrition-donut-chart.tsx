import { memo, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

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
}

interface ArcSegment {
   key: ChartSegment["id"];
   color: string;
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
   strokeWidth = 22,
}: NutritionDonutChartProps) {
   const segments = useMemo<readonly ChartSegment[]>(
      () => [
         {
            id: "protein",
            label: "Protein",
            grams: Math.max(proteinG, 0),
            calories: Math.max(proteinG, 0) * 4,
            color: colors.blue,
         },
         {
            id: "carbs",
            label: "Carbs",
            grams: Math.max(carbsG, 0),
            calories: Math.max(carbsG, 0) * 4,
            color: colors.gold,
         },
         {
            id: "fat",
            label: "Fat",
            grams: Math.max(fatG, 0),
            calories: Math.max(fatG, 0) * 9,
            color: colors.coral,
         },
      ],
      [carbsG, fatG, proteinG],
   );

   const totalMacroCalories = useMemo(
      () => segments.reduce((sum, segment) => sum + segment.calories, 0),
      [segments],
   );

   const chartSegments = useMemo<readonly ArcSegment[]>(() => {
      if (totalMacroCalories <= 0) {
         return [];
      }

      const center = size / 2;
      const radius = (size - strokeWidth) / 2;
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
         const highlightInset = 1.6;
         const highlightSweep = Math.min(Math.max(segmentSweep * 0.4, 10), 26);
         const highlightStart = startAngle + highlightInset;
         const highlightEnd = Math.min(highlightStart + highlightSweep, endAngle - highlightInset);
         const highlightPath =
            highlightEnd > highlightStart
               ? describeArc(
                    center,
                    center,
                    radius - strokeWidth * 0.08,
                    highlightStart,
                    highlightEnd
                 )
               : undefined;

         arcs.push({
            key: segment.id,
            color: segment.color,
            path: describeArc(center, center, radius, startAngle, endAngle),
            highlightPath,
         });
      }

      return arcs;
   }, [segments, size, strokeWidth, totalMacroCalories]);

   const center = size / 2;
   const radius = (size - strokeWidth) / 2;

   return (
      <View style={styles.wrapper}>
         <View style={[styles.chartFrame, { width: size, height: size }]}>
            <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
               {/* Recessed Track Base */}
               <Circle
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke="#F2F4F7"
                  strokeWidth={strokeWidth}
                  fill="none"
               />

               {chartSegments.map(segment => (
                  <G key={segment.key}>
                     {/* Segment body */}
                     <Path
                        d={segment.path}
                        stroke={segment.color}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        fill="none"
                     />
                     {/* Subtle local sheen accent instead of full-arc gloss */}
                     {segment.highlightPath ? (
                        <Path
                           d={segment.highlightPath}
                           stroke="white"
                           strokeWidth={strokeWidth * 0.26}
                           strokeLinecap="round"
                           fill="none"
                           opacity={0.32}
                        />
                     ) : null}
                  </G>
               ))}
            </Svg>

            <View pointerEvents="none" style={styles.centerLabel}>
               <Text style={styles.centerValue}>{Math.round(caloriesKcal)}</Text>
               <Text style={styles.centerUnit}>kcal</Text>
            </View>
         </View>

         <View style={styles.legendRow}>
            {segments.map(segment => (
               <View key={segment.id} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: segment.color }]} />
                  <Text style={styles.legendText}>
                     {segment.label} {Math.round(segment.grams * 10) / 10}g
                  </Text>
               </View>
            ))}
         </View>
      </View>
   );
});

NutritionDonutChart.displayName = "NutritionDonutChart";

const styles = StyleSheet.create({
   wrapper: {
      alignItems: "center",
      gap: spacing.md,
   },
   chartFrame: {
      alignItems: "center",
      justifyContent: "center",
   },
   centerLabel: {
      position: "absolute",
      alignItems: "center",
      justifyContent: "center",
   },
   centerValue: {
      fontSize: 36,
      color: colors.textPrimary,
      fontWeight: "900",
      letterSpacing: -0.5,
   },
   centerUnit: {
      ...typography.label,
      color: colors.textSecondary,
      fontWeight: "800",
      textTransform: "uppercase",
      marginTop: -4,
      letterSpacing: 0.5,
   },
   legendRow: {
      width: "100%",
      flexDirection: "row",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: spacing.sm,
   },
   legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: "#F8F9FB",
      borderRadius: 999,
      borderWidth: 1,
      borderColor: "#ECEFF4",
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
   },
   legendDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
   },
   legendText: {
      ...typography.label,
      color: colors.textPrimary,
      fontWeight: "700",
   },
});
