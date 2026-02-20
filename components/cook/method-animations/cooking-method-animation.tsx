import { memo } from "react";
import { StyleSheet, View } from "react-native";

import { colors } from "@/constants/colors";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";

import { BakingAnimation } from "./baking-animation";
import { BoilingAnimation } from "./boiling-animation";
import { CookingAnimation } from "./cooking-animation";
import { FryingAnimation } from "./frying-animation";
import { GrillingAnimation } from "./grilling-animation";
import { MixingAnimation } from "./mixing-animation";
import { PlatingAnimation } from "./plating-animation";
import { SauteingAnimation } from "./sauteing-animation";
import { SteamingAnimation } from "./steaming-animation";

interface CookingMethodAnimationProps {
   method: CookingMethod;
   size?: number;
   accentColor?: string;
}

function MethodContent({ method, accentColor }: { method: CookingMethod; accentColor: string }) {
   switch (method) {
      case "frying":
         return <FryingAnimation accentColor={accentColor} />;
      case "boiling":
         return <BoilingAnimation accentColor={accentColor} />;
      case "grilling":
         return <GrillingAnimation accentColor={accentColor} />;
      case "sauteing":
         return <SauteingAnimation accentColor={accentColor} />;
      case "baking":
         return <BakingAnimation accentColor={accentColor} />;
      case "steaming":
         return <SteamingAnimation />;
      case "mixing":
         return <MixingAnimation accentColor={accentColor} />;
      case "plating":
         return <PlatingAnimation accentColor={accentColor} />;
      case "roasting":
         return <BakingAnimation accentColor={accentColor} />;
      case "braising":
      case "poaching":
      case "pressure-cooking":
      case "slow-cooking":
         return <BoilingAnimation accentColor={accentColor} />;
      case "marinating":
         return <MixingAnimation accentColor={accentColor} />;
      case "resting":
         return <PlatingAnimation accentColor={accentColor} />;
      case "chopping":
      case "simmering":
      case "generic":
      default:
         return <CookingAnimation accentColor={accentColor} />;
   }
}

function CookingMethodAnimationComponent({
   method,
   size = 220,
   accentColor = colors.primary,
}: CookingMethodAnimationProps) {
   return (
      <View style={[styles.container, { width: size, height: size }]}>
         <View style={[styles.glowLayer, { borderColor: accentColor }]} />
         <View style={styles.glowLayerSecondary} />
         <View style={[styles.glowLayerTertiary, { borderColor: accentColor }]} />
         <View style={styles.surface}>
            <MethodContent method={method} accentColor={accentColor} />
         </View>
      </View>
   );
}

export const CookingMethodAnimation = memo(CookingMethodAnimationComponent);

const styles = StyleSheet.create({
   container: {
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "center",
   },
   glowLayer: {
      position: "absolute",
      width: "92%",
      height: "92%",
      borderRadius: 32,
      borderWidth: 4,
      backgroundColor: "rgba(255,255,255,0.35)",
   },
   glowLayerSecondary: {
      position: "absolute",
      width: "84%",
      height: "84%",
      borderRadius: 28,
      backgroundColor: "rgba(255, 255, 255, 0.45)",
   },
   glowLayerTertiary: {
      position: "absolute",
      width: "76%",
      height: "76%",
      borderRadius: 24,
      borderWidth: 2,
      backgroundColor: "rgba(255, 255, 255, 0.2)",
   },
   surface: {
      width: "100%",
      height: "100%",
      borderRadius: 36,
      overflow: "hidden",
      borderWidth: 1.5,
      borderColor: "rgba(0,0,0,0.05)",
      backgroundColor: "white",
   },
});
