import { memo } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { typography } from "@/constants/typography";
import { deriveDepthPitColors } from "@/lib/utils/depth-colors";

interface GemBadgeProps {
   count: number;
   color: string;
   colorDark: string;
   style?: StyleProp<ViewStyle>;
   size?: number;
}

function GemBadgeComponent({ count, color, colorDark, style, size = 36 }: GemBadgeProps) {
   const depth = Math.max(3, size * 0.1);
   const radius = size * 0.4;
   const { pitFill, pitBorder } = deriveDepthPitColors(colorDark);

   // Refined aesthetic constants
   const innerRadius = Math.max(radius - 2, 0);
   const glossInset = Math.max(3, Math.min(5, Math.round(radius * 0.15)));
   const glossHeight = Math.max(10, Math.min(14, size * 0.36));
   const glossRadius = Math.max(innerRadius - glossInset + 1, 0);
   const contentPaddingTop = Math.max(1, Math.min(2, Math.round(size * 0.04)));
   const contentBottomOffset = Math.max(1, depth - 2);

   return (
      <View
         style={[
            { width: size, height: size + depth, justifyContent: "center", alignItems: "center" },
            style,
         ]}
      >
         {/* Hole / Shadow Pit */}
         <View
            style={[
               styles.hole,
               {
                  width: size,
                  height: size,
                  top: depth,
                  borderRadius: radius,
                  backgroundColor: pitFill,
                  borderColor: pitBorder,
               },
            ]}
         />

         {/* Main Body */}
         <View
            style={[
               styles.body,
               {
                  width: size,
                  height: size,
                  backgroundColor: color,
                  borderColor: colorDark,
                  borderRadius: radius,
                  position: "relative",
               },
            ]}
         >
            {/* Gloss Overlay */}
            <View
               style={[
                  styles.buttonGloss,
                  {
                     top: glossInset,
                     left: glossInset,
                     right: glossInset,
                     height: glossHeight,
                     borderRadius: glossRadius,
                  },
               ]}
            />

            {/* Content Segment */}
            <View
               style={[
                  styles.content,
                  {
                     paddingTop: contentPaddingTop,
                     marginBottom: contentBottomOffset,
                  },
               ]}
            >
               <Text style={[styles.text, { fontSize: size * 0.45 }]}>{count}</Text>
            </View>

            {/* Bottom Bevel */}
            <View
               style={[
                  styles.buttonBevel,
                  {
                     bottom: 0,
                     left: 0,
                     right: 0,
                     backgroundColor: colorDark,
                     height: Math.max(2, depth),
                  },
               ]}
            />
         </View>
      </View>
   );
}

export const GemBadge = memo(GemBadgeComponent);

const styles = StyleSheet.create({
   hole: {
      position: "absolute",
      borderWidth: 2,
   },
   body: {
      position: "absolute",
      top: 0,
      borderWidth: 2,
      borderBottomWidth: 0,
      overflow: "hidden",
      alignItems: "center",
      justifyContent: "center",
   },
   buttonGloss: {
      position: "absolute",
      top: 2,
      left: 2,
      right: 2,
      height: "40%",
      backgroundColor: "rgba(255,255,255,0.25)",
      zIndex: 1,
   },
   content: {
      zIndex: 2,
   },
   buttonBevel: {
      position: "absolute",
      zIndex: 1,
   },
   text: {
      ...typography.bodyBold,
      color: "white",
      textShadowColor: "rgba(0,0,0,0.25)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
   },
});
