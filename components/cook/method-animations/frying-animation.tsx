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
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedG = Animated.createAnimatedComponent(G);

export function FryingAnimation({ accentColor }: { accentColor: string }) {
   const steamFloat = useSharedValue(0);
   const pop = useSharedValue(0);
   const panShake = useSharedValue(0);

   useEffect(() => {
      // Gentle steam rising
      steamFloat.value = withRepeat(
         withTiming(1, { duration: 2500, easing: Easing.linear }),
         -1,
         false,
      );

      // Sizzle popping fat drops
      pop.value = withRepeat(
         withSequence(
            withDelay(800, withTiming(1, { duration: 300, easing: Easing.out(Easing.quad) })),
            withTiming(0, { duration: 400, easing: Easing.in(Easing.quad) }),
            withDelay(600, withTiming(0, { duration: 0 })),
         ),
         -1,
         false,
      );

      // Occasional Pan Tilt (Chef tossing action)
      panShake.value = withRepeat(
         withSequence(
            withDelay(2000, withTiming(1, { duration: 200, easing: Easing.inOut(Easing.quad) })),
            withTiming(0, { duration: 200, easing: Easing.inOut(Easing.quad) }),
            withDelay(2000, withTiming(0, { duration: 0 })),
         ),
         -1,
         false,
      );

      return () => {
         cancelAnimation(steamFloat);
         cancelAnimation(pop);
         cancelAnimation(panShake);
      };
   }, [steamFloat, pop, panShake]);

   const steam1Props = useAnimatedProps(() => {
      const v = steamFloat.value;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [0, -12])}) scale(${interpolate(v, [0, 0.5, 1], [0.95, 1.05, 0.95])})`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 0.7, 0.7, 0]),
      };
   });

   const steam2Props = useAnimatedProps(() => {
      const v = (steamFloat.value + 0.4) % 1;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [0, -16])}) scale(${interpolate(v, [0, 0.5, 1], [0.9, 1.1, 0.9])})`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 0.5, 0.5, 0]),
      };
   });

   const steam3Props = useAnimatedProps(() => {
      const v = (steamFloat.value + 0.8) % 1;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [0, -10])}) scale(${interpolate(v, [0, 0.5, 1], [0.95, 1.05, 0.95])})`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 0.6, 0.6, 0]),
      };
   });

   const pop1Props = useAnimatedProps(() => ({
      transform: `translate(80, 100) translate(0, ${interpolate(pop.value, [0, 1], [0, -12])}) translate(-80, -100)`,
      opacity: interpolate(pop.value, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
   }));

   const pop2Props = useAnimatedProps(() => ({
      transform: `translate(140, 96) translate(0, ${interpolate(pop.value, [0, 1], [0, -18])}) scale(${interpolate(pop.value, [0, 1], [0.5, 1.2])}) translate(-140, -96)`,
      opacity: interpolate(pop.value, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
   }));

   const panProps = useAnimatedProps(() => {
      const v = panShake.value;
      const rotate = interpolate(v, [0, 0.5, 1], [0, -4, 0]);
      const ty = interpolate(v, [0, 0.5, 1], [0, -6, 0]);
      return {
         transform: `translate(110, 130) rotate(${rotate}) translate(0, ${ty}) translate(-110, -130)`,
      };
   });

   const foodJumpProps = useAnimatedProps(() => {
      const v = panShake.value;
      const ty = interpolate(v, [0, 0.5, 1], [0, -12, 0]);
      return {
         transform: `translate(110, 110) translate(0, ${ty}) translate(-110, -110)`,
      };
   });

   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         {/* Background */}
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FDF8F5" />

         {/* Floor Shadow */}
         <Ellipse cx={110} cy={168} rx={60} ry={12} fill="#E8DDD8" opacity={0.6} />

         {/* Steam Wisps */}
         <AnimatedPath
            d="M80 70C84 56 70 44 80 30"
            stroke="#D8E2ED"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            animatedProps={steam1Props}
         />
         <AnimatedPath
            d="M110 66C116 50 100 38 110 24"
            stroke="#D8E2ED"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
            animatedProps={steam2Props}
         />
         <AnimatedPath
            d="M140 70C134 56 146 44 140 30"
            stroke="#D8E2ED"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            animatedProps={steam3Props}
         />

         {/* Pan and Food Container (Tosses) */}
         <AnimatedG animatedProps={panProps}>
            {/* Pan body */}
            <Path d="M46 120 L58 144 C66 156 154 156 162 144 L174 120 Z" fill="#242C33" />
            <Ellipse cx={110} cy={120} rx={64} ry={20} fill="#14181C" />

            {/* Inner pan glossy rim */}
            <Ellipse cx={110} cy={122} rx={58} ry={16} fill="#3E4C59" />

            {/* Hot oil surface */}
            <Ellipse cx={110} cy={124} rx={50} ry={12} fill="#FFD036" opacity={0.6} />
            <Ellipse cx={110} cy={124} rx={44} ry={10} fill="#FF9A40" opacity={0.4} />

            {/* Long premium handle */}
            <Rect
               x={160}
               y={114}
               width={46}
               height={10}
               rx={5}
               fill="#3E4C59"
               transform="rotate(-15 160 114)"
            />
            <Rect
               x={170}
               y={118}
               width={40}
               height={4}
               rx={2}
               fill="#5C6B7B"
               transform="rotate(-15 160 114)"
            />
            <Rect
               x={164}
               y={110}
               width={8}
               height={14}
               rx={2}
               fill="#7A8B9D"
               transform="rotate(-15 160 114)"
            />

            {/* Front pan highlight */}
            <Path
               d="M60 140 C80 150 140 150 160 140 L154 146 C130 154 90 154 66 146 Z"
               fill="white"
               opacity={0.15}
            />

            {/* Food Items (Bouncing with pan) */}
            <AnimatedG animatedProps={foodJumpProps}>
               {/* Egg White */}
               <Ellipse cx={110} cy={122} rx={22} ry={10} fill="#FFF" />
               <Ellipse cx={94} cy={120} rx={14} ry={8} fill="#FFF" />

               {/* Egg Yolk Highlighted */}
               <Ellipse cx={104} cy={116} rx={8} ry={6} fill="#FFAA00" />
               <Ellipse
                  cx={102}
                  cy={114}
                  rx={3}
                  ry={2}
                  fill="white"
                  opacity={0.6}
                  transform="rotate(-20 102 114)"
               />

               {/* Bacon / Red Meat strips */}
               <Rect
                  x={126}
                  y={114}
                  width={24}
                  height={6}
                  rx={3}
                  fill={accentColor}
                  transform="rotate(-20 126 114)"
               />
               <Rect
                  x={126}
                  y={116}
                  width={20}
                  height={2}
                  rx={1}
                  fill="white"
                  opacity={0.3}
                  transform="rotate(-20 126 114)"
               />

               <Rect
                  x={120}
                  y={120}
                  width={28}
                  height={6}
                  rx={3}
                  fill={accentColor}
                  transform="rotate(-10 120 120)"
               />
               <Rect
                  x={120}
                  y={122}
                  width={24}
                  height={2}
                  rx={1}
                  fill="white"
                  opacity={0.3}
                  transform="rotate(-10 120 120)"
               />

               {/* Green Herb Garnish */}
               <Circle cx={114} cy={126} r={3} fill={colors.green} />
               <Circle cx={124} cy={128} r={2} fill={colors.green} />
               <Circle cx={90} cy={124} r={2.5} fill={colors.green} />
            </AnimatedG>

            {/* Oil Splatter/Pops (Animated) */}
            <AnimatedCircle cx={80} cy={100} r={4} fill={colors.gold} animatedProps={pop1Props} />
            <AnimatedEllipse
               cx={140}
               cy={96}
               rx={3}
               ry={5}
               fill="#FFAA00"
               animatedProps={pop2Props}
            />
         </AnimatedG>
      </Svg>
   );
}
