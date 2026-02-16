import { memo, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, Line, Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";

interface CookingMethodAnimationProps {
  method: CookingMethod;
  size?: number;
  accentColor?: string;
}

function MethodSvg({ method, accentColor }: { method: CookingMethod; accentColor: string }) {
  switch (method) {
    case "frying":
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FFF7EB" />
          {/* Steam wisps */}
          <Path d="M80 80C82 72 78 64 80 56" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.5} />
          <Path d="M110 74C112 66 108 58 110 50" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.4} />
          <Path d="M140 78C142 70 138 62 140 54" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.45} />
          {/* Pan body */}
          <Circle cx={110} cy={120} r={58} fill="#EDEFF2" />
          <Ellipse cx={110} cy={124} rx={54} ry={16} fill="#373E4A" />
          <Rect x={154} y={114} width={42} height={12} rx={6} fill="#5C6675" />
          <Ellipse cx={110} cy={118} rx={42} ry={12} fill="#8F99AA" />
          {/* Oil sheen */}
          <Ellipse cx={100} cy={116} rx={28} ry={6} fill={colors.gold} opacity={0.15} />
          {/* Food items */}
          <Circle cx={86} cy={116} r={7} fill={accentColor} opacity={0.9} />
          <Circle cx={102} cy={112} r={4} fill={accentColor} opacity={0.6} />
          <Circle cx={116} cy={120} r={8} fill={colors.gold} opacity={0.9} />
          <Circle cx={131} cy={112} r={6} fill={colors.green} opacity={0.8} />
          <Circle cx={120} cy={108} r={3} fill={colors.green} opacity={0.6} />
          {/* Sizzle dots */}
          <Circle cx={95} cy={106} r={1.5} fill="white" opacity={0.7} />
          <Circle cx={125} cy={104} r={1.5} fill="white" opacity={0.6} />
        </Svg>
      );
    case "boiling":
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#EEF9FF" />
          {/* Steam clouds */}
          <Path d="M84 62C86 52 82 44 84 34" stroke="#C7E8FF" strokeWidth={2.5} strokeLinecap="round" opacity={0.5} />
          <Path d="M110 56C112 46 108 38 110 28" stroke="#C7E8FF" strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
          <Path d="M136 60C138 50 134 42 136 32" stroke="#C7E8FF" strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
          <Path d="M96 58C98 48 94 40 96 30" stroke="#C7E8FF" strokeWidth={2} strokeLinecap="round" opacity={0.35} />
          <Path d="M124 54C126 44 122 36 124 26" stroke="#C7E8FF" strokeWidth={2} strokeLinecap="round" opacity={0.4} />
          {/* Pot body */}
          <Rect x={54} y={82} width={112} height={72} rx={24} fill="#4C5D72" />
          <Rect x={48} y={72} width={124} height={20} rx={10} fill="#7184A0" />
          <Rect x={44} y={92} width={8} height={40} rx={4} fill="#7184A0" />
          <Rect x={168} y={92} width={8} height={40} rx={4} fill="#7184A0" />
          {/* Water surface */}
          <Ellipse cx={110} cy={90} rx={58} ry={10} fill="#A5DFFF" />
          <Ellipse cx={110} cy={88} rx={40} ry={5} fill="#C7EEFF" opacity={0.5} />
          {/* Bubbles */}
          <Circle cx={88} cy={88} r={5} fill="white" opacity={0.8} />
          <Circle cx={102} cy={90} r={4} fill="white" opacity={0.7} />
          <Circle cx={122} cy={86} r={6} fill="white" opacity={0.8} />
          <Circle cx={138} cy={90} r={3} fill="white" opacity={0.7} />
          <Circle cx={80} cy={84} r={2.5} fill="white" opacity={0.5} />
          <Circle cx={145} cy={86} r={2} fill="white" opacity={0.5} />
          <Circle cx={114} cy={82} r={3} fill="white" opacity={0.6} />
        </Svg>
      );
    case "grilling":
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FFF3EC" />
          {/* Flames under grill */}
          <Path d="M78 156C80 148 76 142 80 136" stroke={colors.red} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
          <Path d="M98 158C100 150 96 144 100 138" stroke={colors.gold} strokeWidth={2.5} strokeLinecap="round" opacity={0.5} />
          <Path d="M118 156C120 148 116 142 120 136" stroke={colors.red} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
          <Path d="M138 158C140 150 136 144 140 138" stroke={colors.gold} strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
          {/* Grill body */}
          <Rect x={58} y={90} width={104} height={56} rx={14} fill="#34363C" />
          {[0, 1, 2, 3, 4].map((offset) => (
            <Line
              key={offset}
              x1={68 + offset * 20}
              y1={94}
              x2={68 + offset * 20}
              y2={142}
              stroke="#555862"
              strokeWidth={4}
            />
          ))}
          {/* Food items */}
          <Path d="M76 100L144 100" stroke="#FF8B59" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
          <Path d="M76 118L142 118" stroke={accentColor} strokeWidth={8} strokeLinecap="round" />
          {/* Grill marks on food */}
          <Line x1={85} y1={96} x2={85} y2={104} stroke="#CC6030" strokeWidth={1.5} opacity={0.4} />
          <Line x1={105} y1={96} x2={105} y2={104} stroke="#CC6030" strokeWidth={1.5} opacity={0.4} />
          <Line x1={125} y1={96} x2={125} y2={104} stroke="#CC6030" strokeWidth={1.5} opacity={0.4} />
          {/* Smoke wisps */}
          <Path d="M88 82C90 74 86 68 88 60" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.35} />
          <Path d="M130 78C132 70 128 64 130 56" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.3} />
          {/* Legs */}
          <Path d="M70 146L66 166M150 146L154 166" stroke="#555862" strokeWidth={7} />
        </Svg>
      );
    case "sauteing":
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FFF7EE" />
          {/* Motion lines */}
          <Path d="M48 96C42 92 38 96 32 94" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.3} />
          <Path d="M52 106C46 102 42 106 36 104" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.25} />
          {/* Tossed food particles */}
          <Circle cx={82} cy={88} r={4} fill={colors.green} opacity={0.6} />
          <Circle cx={100} cy={82} r={3} fill={accentColor} opacity={0.5} />
          <Circle cx={120} cy={86} r={3.5} fill={colors.gold} opacity={0.5} />
          {/* Pan body */}
          <Path d="M44 132C62 102 158 102 176 132Z" fill="#485264" />
          <Path d="M58 126C74 110 146 110 162 126Z" fill="#6E7B91" />
          <Rect x={166} y={120} width={38} height={10} rx={5} fill="#5C6675" />
          {/* Food in pan */}
          <Circle cx={92} cy={114} r={7} fill={colors.green} />
          <Circle cx={108} cy={108} r={6} fill={accentColor} />
          <Circle cx={126} cy={113} r={7} fill={colors.gold} />
          <Circle cx={110} cy={118} r={4} fill={colors.red} opacity={0.7} />
          {/* Steam */}
          <Path d="M90 96C92 88 88 82 90 74" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.35} />
          <Path d="M130 94C132 86 128 80 130 72" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.3} />
        </Svg>
      );
    case "baking":
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FFF8EF" />
          {/* Oven body */}
          <Rect x={54} y={66} width={112} height={92} rx={16} fill="#E4E8EF" />
          {/* Oven door frame */}
          <Rect x={60} y={72} width={100} height={78} rx={12} fill="#D2D8E2" />
          {/* Oven window */}
          <Rect x={64} y={86} width={92} height={50} rx={10} fill="#8C96A8" />
          {/* Glow from inside */}
          <Rect x={70} y={92} width={80} height={38} rx={6} fill={colors.gold} opacity={0.12} />
          {/* Food inside */}
          <Ellipse cx={110} cy={112} rx={22} ry={14} fill={accentColor} opacity={0.5} />
          <Ellipse cx={100} cy={114} rx={8} ry={5} fill={accentColor} opacity={0.3} />
          <Ellipse cx={120} cy={110} rx={6} ry={4} fill={colors.gold} opacity={0.3} />
          {/* Oven knobs */}
          <Circle cx={84} cy={154} r={6} fill="#A6AFBE" />
          <Circle cx={110} cy={154} r={4} fill="#A6AFBE" />
          <Circle cx={136} cy={154} r={6} fill="#A6AFBE" />
          {/* Heat waves */}
          <Path d="M80 58C82 52 78 48 80 42" stroke={colors.gold} strokeWidth={2} strokeLinecap="round" opacity={0.3} />
          <Path d="M110 54C112 48 108 44 110 38" stroke={colors.gold} strokeWidth={2} strokeLinecap="round" opacity={0.35} />
          <Path d="M140 58C142 52 138 48 140 42" stroke={colors.gold} strokeWidth={2} strokeLinecap="round" opacity={0.3} />
        </Svg>
      );
    case "steaming":
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#F2FBF7" />
          {/* Large steam clouds */}
          <Path d="M84 70C86 58 82 48 84 36" stroke="#C7E8FF" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
          <Path d="M100 64C102 52 98 42 100 30" stroke="#C7E8FF" strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
          <Path d="M116 66C118 54 114 44 116 32" stroke="#C7E8FF" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
          <Path d="M132 68C134 56 130 46 132 34" stroke="#C7E8FF" strokeWidth={2.5} strokeLinecap="round" opacity={0.4} />
          {/* Steam cloud puffs */}
          <Circle cx={88} cy={36} r={6} fill="#E8F6FF" opacity={0.4} />
          <Circle cx={120} cy={32} r={7} fill="#E8F6FF" opacity={0.35} />
          {/* Steamer body */}
          <Rect x={66} y={100} width={88} height={44} rx={16} fill="#4F6677" />
          {/* Steamer holes */}
          <Circle cx={90} cy={108} r={2} fill="#3A4D5E" />
          <Circle cx={110} cy={108} r={2} fill="#3A4D5E" />
          <Circle cx={130} cy={108} r={2} fill="#3A4D5E" />
          {/* Lid */}
          <Rect x={72} y={90} width={76} height={14} rx={7} fill="#6B8499" />
          <Circle cx={110} cy={86} r={4} fill="#7D96AD" />
          {/* Water surface */}
          <Ellipse cx={110} cy={90} rx={34} ry={7} fill="#C7E8FF" />
          {/* Bubbles escaping */}
          <Circle cx={92} cy={90} r={4} fill="white" opacity={0.75} />
          <Circle cx={110} cy={88} r={5} fill="white" opacity={0.75} />
          <Circle cx={128} cy={90} r={4} fill="white" opacity={0.75} />
          <Circle cx={100} cy={84} r={2.5} fill="white" opacity={0.5} />
          <Circle cx={120} cy={82} r={2} fill="white" opacity={0.45} />
        </Svg>
      );
    case "mixing":
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#F9F5FF" />
          {/* Splatter droplets */}
          <Circle cx={72} cy={100} r={3} fill={accentColor} opacity={0.3} />
          <Circle cx={148} cy={96} r={2.5} fill={accentColor} opacity={0.25} />
          <Circle cx={80} cy={86} r={2} fill={colors.gold} opacity={0.3} />
          {/* Bowl */}
          <Path d="M62 120C72 156 148 156 158 120Z" fill="#7D86A0" />
          <Ellipse cx={110} cy={120} rx={48} ry={12} fill="#B7C1D5" />
          {/* Batter surface */}
          <Ellipse cx={110} cy={118} rx={38} ry={8} fill="#D4CBEA" opacity={0.4} />
          {/* Whisk */}
          <Rect x={126} y={70} width={8} height={70} rx={4} fill="#65718D" />
          <Rect x={124} y={66} width={12} height={8} rx={4} fill="#55627A" />
          {/* Whisk wires */}
          <Path
            d="M119 106C123 111 137 111 141 106M119 116C123 121 137 121 141 116M119 126C123 131 137 131 141 126"
            stroke={accentColor}
            strokeWidth={4}
            strokeLinecap="round"
          />
          {/* Motion arcs */}
          <Path d="M76 112C72 106 74 98 80 96" stroke="#B7C1D5" strokeWidth={2} strokeLinecap="round" opacity={0.3} />
          <Path d="M144 110C148 104 146 96 140 94" stroke="#B7C1D5" strokeWidth={2} strokeLinecap="round" opacity={0.3} />
        </Svg>
      );
    case "plating":
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#F8FCFF" />
          {/* Plate rim */}
          <Circle cx={110} cy={114} r={52} fill="#EFF3F8" />
          <Circle cx={110} cy={114} r={48} fill="#E8ECF2" />
          {/* Plate center */}
          <Circle cx={110} cy={114} r={36} fill="white" />
          {/* Food arrangement */}
          <Circle cx={96} cy={108} r={7} fill={colors.green} />
          <Circle cx={112} cy={104} r={6} fill={accentColor} />
          <Circle cx={124} cy={112} r={5} fill={colors.gold} />
          <Circle cx={106} cy={120} r={4} fill={colors.red} opacity={0.7} />
          {/* Garnish lines */}
          <Path d="M92 118C96 122 104 124 110 122" stroke={colors.green} strokeWidth={1.5} opacity={0.4} />
          {/* Sauce drizzle */}
          <Path d="M100 126C106 128 116 126 120 124" stroke={accentColor} strokeWidth={1.5} strokeLinecap="round" opacity={0.35} />
          {/* Utensils */}
          <Path d="M76 80L90 94M144 80L130 94" stroke="#C4D0DF" strokeWidth={5} />
          <Path d="M72 76L74 78" stroke="#B4C0CF" strokeWidth={6} strokeLinecap="round" />
          <Path d="M148 76L146 78" stroke="#B4C0CF" strokeWidth={6} strokeLinecap="round" />
        </Svg>
      );
    case "generic":
    default:
      return (
        <Svg viewBox="0 0 220 220" width="100%" height="100%">
          <Rect x={0} y={0} width={220} height={220} rx={36} fill="#F7F8FB" />
          <Circle cx={110} cy={114} r={50} fill="#E3E8F1" />
          {/* Pan */}
          <Rect x={78} y={108} width={64} height={22} rx={11} fill="#6D7A90" />
          <Rect x={140} y={112} width={30} height={10} rx={5} fill="#8898B0" />
          {/* Food items */}
          <Circle cx={92} cy={118} r={6} fill={accentColor} />
          <Circle cx={110} cy={118} r={5} fill={colors.gold} />
          <Circle cx={125} cy={116} r={6} fill={colors.green} />
          <Circle cx={100} cy={112} r={3} fill={accentColor} opacity={0.5} />
          {/* Steam */}
          <Path d="M94 98C96 90 92 84 94 76" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.3} />
          <Path d="M116 96C118 88 114 82 116 74" stroke="#D4D8E0" strokeWidth={2} strokeLinecap="round" opacity={0.25} />
        </Svg>
      );
  }
}

function CookingMethodAnimationComponent({
  method,
  size = 220,
  accentColor = colors.primary,
}: CookingMethodAnimationProps) {
  const floatProgress = useSharedValue(0);
  const pulseProgress = useSharedValue(0);
  const driftProgress = useSharedValue(0);
  const shimmerProgress = useSharedValue(0);

  useEffect(() => {
    floatProgress.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
    pulseProgress.value = withRepeat(
      withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
    driftProgress.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    shimmerProgress.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );

    return () => {
      cancelAnimation(floatProgress);
      cancelAnimation(pulseProgress);
      cancelAnimation(driftProgress);
      cancelAnimation(shimmerProgress);
    };
  }, [driftProgress, floatProgress, pulseProgress, shimmerProgress, method]);

  const bubbleOneStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(driftProgress.value, [0, 1], [-6, 4]) },
      { translateY: interpolate(floatProgress.value, [0, 1], [8, -8]) },
      { scale: interpolate(pulseProgress.value, [0, 1], [0.88, 1.08]) },
    ],
    opacity: interpolate(floatProgress.value, [0, 1], [0.25, 0.55]),
  }));

  const bubbleTwoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(driftProgress.value, [0, 1], [4, -5]) },
      { translateY: interpolate(floatProgress.value, [0, 1], [-6, 6]) },
      { scale: interpolate(pulseProgress.value, [0, 1], [1.05, 0.88]) },
    ],
    opacity: interpolate(pulseProgress.value, [0, 1], [0.5, 0.2]),
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(shimmerProgress.value, [0, 1], [3, -3]) },
      { translateY: interpolate(shimmerProgress.value, [0, 1], [-4, 4]) },
      { scale: interpolate(shimmerProgress.value, [0, 1], [0.92, 1.12]) },
    ],
    opacity: interpolate(shimmerProgress.value, [0, 1], [0.1, 0.3]),
  }));

  const surfaceStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(floatProgress.value, [0, 1], [3, -3]) },
      { scale: interpolate(pulseProgress.value, [0, 1], [0.97, 1.03]) },
    ],
  }));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={[styles.glowLayer, bubbleOneStyle, { borderColor: accentColor }]} />
      <Animated.View style={[styles.glowLayerSecondary, bubbleTwoStyle]} />
      <Animated.View style={[styles.glowLayerTertiary, shimmerStyle, { borderColor: accentColor }]} />

      <Animated.View style={[styles.surface, surfaceStyle]}>
        <MethodSvg method={method} accentColor={accentColor} />
      </Animated.View>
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
