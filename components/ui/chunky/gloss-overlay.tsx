import { memo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

type GlossVariant = "button" | "header";

interface GlossOverlayProps {
   variant?: GlossVariant;
}

function GlossOverlayComponent({ variant = "button" }: GlossOverlayProps) {
   return (
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
         {variant === "header" ? (
            <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 40" preserveAspectRatio="none">
               <Path d="M0 0 Q 50 15 100 0 Z" fill="white" opacity={0.12} />
               <Path d="M0 0 L 100 0 L 100 2 L 0 2 Z" fill="white" opacity={0.2} />
               <Path d="M-20 40 L 10 40 L 40 0 L 10 0 Z" fill="white" opacity={0.1} />
            </Svg>
         ) : (
            <Svg style={StyleSheet.absoluteFill} viewBox="0 0 40 40" preserveAspectRatio="none">
               <Path d="M0 0 Q 20 15 40 0 Z" fill="white" opacity={0.15} />
               <Path d="M0 0 L 40 0 L 40 2 L 0 2 Z" fill="white" opacity={0.2} />
            </Svg>
         )}
      </View>
   );
}

export const GlossOverlay = memo(GlossOverlayComponent);
