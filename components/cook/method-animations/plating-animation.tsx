import { useEffect } from "react";
import Animated, {
   Easing,
   cancelAnimation,
   interpolate,
   useAnimatedProps,
   useSharedValue,
   withDelay,
   withRepeat,
   withSequence,
   withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedG = Animated.createAnimatedComponent(G);

export function PlatingAnimation({ accentColor }: { accentColor: string }) {
   const clocheLift = useSharedValue(0);
   const sparkleTwinkle = useSharedValue(0);
   const foodBounce = useSharedValue(0);

   useEffect(() => {
      // Cloche (dome) lifting up playfully
      clocheLift.value = withRepeat(
         withSequence(
            withDelay(
               500,
               withTiming(1, { duration: 600, easing: Easing.bezier(0.34, 1.56, 0.64, 1) }),
            ),
            withDelay(1200, withTiming(0, { duration: 400, easing: Easing.inOut(Easing.quad) })),
         ),
         -1,
         false,
      );

      // Sparkles shining when revealed
      sparkleTwinkle.value = withRepeat(
         withSequence(
            withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
         ),
         -1,
         false,
      );

      // Cute food pulse
      foodBounce.value = withRepeat(
         withSequence(
            withTiming(1, { duration: 800, easing: Easing.inOut(Easing.quad) }),
            withTiming(0, { duration: 800, easing: Easing.inOut(Easing.quad) }),
         ),
         -1,
         false,
      );

      return () => {
         cancelAnimation(clocheLift);
         cancelAnimation(sparkleTwinkle);
         cancelAnimation(foodBounce);
      };
   }, [clocheLift, sparkleTwinkle, foodBounce]);

   const clocheProps = useAnimatedProps(() => {
      const v = clocheLift.value;
      const rotate = interpolate(v, [0, 1], [0, 10]);
      return {
         transform: `translate(110, 110) translate(0, ${interpolate(v, [0, 1], [0, -32])}) rotate(${rotate}) translate(-110, -110)`,
      };
   });

   const foodProps = useAnimatedProps(() => {
      const v = foodBounce.value;
      const scale = interpolate(v, [0, 1], [0.96, 1.04]);
      return {
         transform: `translate(110, 134) scale(${scale}) translate(-110, -134)`,
      };
   });

   const sparkle1Props = useAnimatedProps(() => {
      const reveal = interpolate(clocheLift.value, [0, 0.4, 1], [0, 0, 1]); // Only show when cloche is lifted
      const twinkle = interpolate(sparkleTwinkle.value, [0, 1], [0.4, 1]);
      return {
         transform: `translate(70, 90) scale(${reveal * twinkle}) rotate(${interpolate(sparkleTwinkle.value, [0, 1], [0, 45])}) translate(-70, -90)`,
         opacity: reveal * twinkle,
      };
   });

   const sparkle2Props = useAnimatedProps(() => {
      const reveal = interpolate(clocheLift.value, [0, 0.4, 1], [0, 0, 1]);
      const twinkle = interpolate(sparkleTwinkle.value, [0, 1], [1, 0.4]);
      return {
         transform: `translate(150, 100) scale(${reveal * twinkle}) rotate(${interpolate(sparkleTwinkle.value, [0, 1], [45, 0])}) translate(-150, -100)`,
         opacity: reveal * twinkle,
      };
   });

   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         {/* Background base */}
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#F8FCFF" />

         {/* Drop shadow / Floor */}
         <Ellipse cx={110} cy={168} rx={66} ry={14} fill="#E2E8F0" opacity={0.6} />

         {/* The Fancy Plate (Static base) */}
         <Ellipse cx={110} cy={144} rx={60} ry={16} fill="#CBD5E1" />
         <Ellipse cx={110} cy={142} rx={60} ry={16} fill="#F1F5F9" />
         <Ellipse cx={110} cy={142} rx={44} ry={10} fill="#FFFFFF" />

         {/* Sparkling Magic (Only visible when lifted) */}
         <AnimatedPath
            d="M70 82L72 90L80 92L72 94L70 102L68 94L60 92L68 90Z"
            fill={colors.gold}
            animatedProps={sparkle1Props}
         />
         <AnimatedPath
            d="M150 94L151 99L156 100L151 101L150 106L149 101L144 100L149 99Z"
            fill="#FFAA00"
            animatedProps={sparkle2Props}
         />

         {/* Fancy Plated Food Arrangement */}
         <AnimatedG animatedProps={foodProps}>
            {/* Base sauce/purée swipe */}
            <Path
               d="M80 144 C80 138 140 138 130 146 C120 154 80 150 80 144 Z"
               fill={colors.green}
               opacity={0.4}
            />
            <Path
               d="M86 148 C96 152 126 148 136 140"
               stroke={accentColor}
               strokeWidth={4}
               strokeLinecap="round"
               opacity={0.6}
            />

            {/* Premium Protein / Main element */}
            <Ellipse cx={110} cy={136} rx={22} ry={10} fill={accentColor} />
            <Ellipse cx={106} cy={134} rx={16} ry={6} fill="#FFF" opacity={0.2} />

            {/* Garnish dots and veggies */}
            <Circle cx={94} cy={138} r={5} fill={colors.gold} />
            <Circle cx={86} cy={140} r={3} fill={colors.gold} />

            <Circle cx={130} cy={134} r={6} fill={colors.green} />
            <Circle cx={124} cy={140} r={4} fill={colors.green} />

            {/* Microgreens / herbs on top */}
            <Path
               d="M106 130 Q110 120 114 128"
               stroke={colors.green}
               strokeWidth={2.5}
               strokeLinecap="round"
               fill="none"
            />
            <Path
               d="M112 128 Q116 122 120 130"
               stroke={colors.green}
               strokeWidth={2}
               strokeLinecap="round"
               fill="none"
            />
         </AnimatedG>

         {/* The Silver Cloche (Dome Cover) */}
         <AnimatedG animatedProps={clocheProps}>
            {/* Cloche Back shadow (inside) */}
            <Path
               d="M46 140 C46 100 70 70 110 70 C150 70 174 100 174 140 L46 140 Z"
               fill="#94A3B8"
            />

            {/* Cloche Main Dome */}
            <Path
               d="M46 142 C46 100 70 70 110 70 C150 70 174 100 174 142 C174 150 150 156 110 156 C70 156 46 150 46 142 Z"
               fill="#E2E8F0"
            />

            {/* Glossy Reflection Curves */}
            <Path
               d="M54 136 C54 106 74 78 110 78 C144 78 160 100 166 130 C154 144 94 146 54 136 Z"
               fill="white"
               opacity={0.6}
            />
            <Path
               d="M64 130 C64 110 80 88 110 88 C130 88 146 104 150 126 C130 134 84 132 64 130 Z"
               fill="white"
               opacity={0.4}
            />

            {/* Cloche Handle */}
            <Circle cx={110} cy={66} r={12} fill="#94A3B8" />
            <Circle cx={110} cy={64} r={12} fill="#F1F5F9" />
            <Circle cx={106} cy={60} r={4} fill="white" opacity={0.8} />

            {/* Cloche Bottom Rim */}
            <Ellipse cx={110} cy={142} rx={64} ry={12} fill="#CBD5E1" />
            <Ellipse cx={110} cy={140} rx={64} ry={12} fill="#F8FAFC" />
            <Ellipse cx={110} cy={140} rx={60} ry={10} fill="#E2E8F0" />
         </AnimatedG>
      </Svg>
   );
}
