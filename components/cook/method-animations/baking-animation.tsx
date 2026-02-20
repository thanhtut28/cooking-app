import { useEffect } from "react";
import Animated, {
   Easing,
   cancelAnimation,
   interpolate,
   useAnimatedProps,
   useSharedValue,
   withRepeat,
   withSequence,
   withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedG = Animated.createAnimatedComponent(G);

export function BakingAnimation({ accentColor }: { accentColor: string }) {
   const pulse = useSharedValue(0);
   const float = useSharedValue(0);

   useEffect(() => {
      // Glow and dough slow rise pulse
      pulse.value = withRepeat(
         withSequence(
            withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
         ),
         -1,
         false,
      );

      // Heat waves drifting up
      float.value = withRepeat(withTiming(1, { duration: 2000, easing: Easing.linear }), -1, false);

      return () => {
         cancelAnimation(pulse);
         cancelAnimation(float);
      };
   }, [pulse, float]);

   const glowProps = useAnimatedProps(() => ({
      opacity: interpolate(pulse.value, [0, 1], [0.3, 0.7]),
   }));

   const doughProps = useAnimatedProps(() => {
      const scaleX = interpolate(pulse.value, [0, 1], [0.9, 1.05]);
      const scaleY = interpolate(pulse.value, [0, 1], [0.85, 1.1]);
      const ty = interpolate(pulse.value, [0, 1], [5, -4]);
      return {
         transform: `translate(110, 126) translate(0, ${ty}) scale(${scaleX}, ${scaleY}) translate(-110, -126)`,
      };
   });

   const heat1Props = useAnimatedProps(() => {
      const v = float.value;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [8, -8])})`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 0.6, 0.6, 0]),
      };
   });

   const heat2Props = useAnimatedProps(() => {
      const v = (float.value + 0.5) % 1;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [8, -8])})`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 0.5, 0.5, 0]),
      };
   });

   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         {/* Background */}
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FDF8F5" />

         {/* Floor Shadow */}
         <Ellipse cx={110} cy={174} rx={65} ry={14} fill="#E8DDD8" opacity={0.6} />

         {/* Heat Waves Rising from top */}
         <AnimatedPath
            d="M80 64C84 56 76 48 80 40"
            stroke={colors.gold}
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
            animatedProps={heat1Props}
         />
         <AnimatedPath
            d="M110 60C114 52 106 44 110 36"
            stroke={colors.gold}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            animatedProps={heat2Props}
         />
         <AnimatedPath
            d="M140 64C144 56 136 48 140 40"
            stroke={colors.gold}
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
            animatedProps={heat1Props}
         />

         {/* The Gamified Chunky Oven */}
         {/* Oven Body Base Shadow/Side */}
         <Rect x={44} y={64} width={132} height={106} rx={22} fill="#3E4C59" />

         {/* Oven Body Main (Cute Teal/Mint or warm gray, let's use a premium warm slate gray) */}
         <Rect x={44} y={58} width={132} height={106} rx={22} fill="#5C6B7B" />

         {/* Oven Top Rim Highlight */}
         <Path
            d="M66 58 L154 58 C166 58 176 68 176 80 L176 74 C176 62 166 52 154 52 L66 52 C54 52 44 62 44 74 L44 80 C44 68 54 58 66 58 Z"
            fill="#7A8B9D"
         />

         {/* Control Panel Area */}
         <Rect x={56} y={68} width={108} height={24} rx={12} fill="#465463" />

         {/* Knobs */}
         <Circle cx={72} cy={80} r={6} fill="#A2B1C1" />
         <Circle cx={72} cy={80} r={3} fill="#CCD6E0" opacity={0.6} transform="translate(-1, -1)" />

         <Circle cx={92} cy={80} r={4} fill="#8A99A8" />
         <Circle cx={148} cy={80} r={6} fill="#A2B1C1" />
         <Circle
            cx={148}
            cy={80}
            r={3}
            fill="#CCD6E0"
            opacity={0.6}
            transform="translate(-1, -1)"
         />

         {/* Digital Timer */}
         <Rect x={104} y={74} width={28} height={12} rx={4} fill="#242C33" />
         <Rect x={110} y={78} width={4} height={4} rx={1} fill={colors.gold} />
         <Rect x={116} y={78} width={4} height={4} rx={1} fill={colors.gold} />

         {/* Oven Door Frame */}
         <Rect x={54} y={100} width={112} height={54} rx={14} fill="#D4DEE8" />

         {/* Oven Window Glass (Dark inside) */}
         <Rect x={64} y={108} width={92} height={38} rx={10} fill="#35174D" />

         {/* Glowing interior base */}
         <Rect x={64} y={130} width={92} height={16} rx={8} fill="#5D2689" opacity={0.8} />

         {/* Animated Warm Oven Glow */}
         <AnimatedRect
            x={64}
            y={108}
            width={92}
            height={38}
            rx={10}
            fill="#FF9A40"
            animatedProps={glowProps}
         />

         {/* Rack */}
         <Rect x={68} y={136} width={84} height={4} rx={2} fill="#2C1240" />

         {/* Baking Food (Cake / Bread Loaf) */}
         <AnimatedG animatedProps={doughProps}>
            {/* Base of loaf */}
            <Rect x={86} y={120} width={48} height={16} rx={6} fill={accentColor} />
            {/* Puffed top of loaf */}
            <Ellipse cx={110} cy={118} rx={26} ry={14} fill={accentColor} />
            {/* Highlights for 3D loaf */}
            <Ellipse
               cx={104}
               cy={112}
               rx={12}
               ry={6}
               fill="white"
               opacity={0.3}
               transform="rotate(-10 104 112)"
            />
            <Path
               d="M96 122 Q110 114 124 122"
               stroke="#5D2689"
               strokeWidth={3}
               strokeLinecap="round"
               opacity={0.2}
               fill="none"
            />
         </AnimatedG>

         {/* Door Handle */}
         <Rect x={80} y={100} width={60} height={6} rx={3} fill="#B0BDCC" />

         {/* Glass Glare */}
         <Path d="M72 112 L84 112 L76 140 L64 140 Z" fill="white" opacity={0.15} />
         <Path d="M88 112 L92 112 L84 140 L80 140 Z" fill="white" opacity={0.1} />
      </Svg>
   );
}
