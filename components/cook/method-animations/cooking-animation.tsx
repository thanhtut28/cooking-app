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
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedG = Animated.createAnimatedComponent(G);

export function CookingAnimation({ accentColor }: { accentColor: string }) {
   const steamFloat = useSharedValue(0);
   const starTwinkle = useSharedValue(0);
   const foodBounce = useSharedValue(0);
   const potShake = useSharedValue(0);

   useEffect(() => {
      // Gentle steam rising
      steamFloat.value = withRepeat(
         withTiming(1, { duration: 3000, easing: Easing.linear }),
         -1,
         false,
      );

      // Stars twinkling and rotating slightly
      starTwinkle.value = withRepeat(
         withSequence(
            withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
         ),
         -1,
         false,
      );

      // Cute little bounce for the ingredients popping out
      foodBounce.value = withRepeat(
         withSequence(
            withDelay(
               1000,
               withTiming(1, { duration: 400, easing: Easing.bezier(0.34, 1.56, 0.64, 1) }),
            ),
            withTiming(0, { duration: 400, easing: Easing.bezier(0.36, 0, 0.66, -0.56) }),
            withDelay(1000, withTiming(0, { duration: 0 })),
         ),
         -1,
         false,
      );

      // Slow chunky wobble/boil for the pot
      potShake.value = withRepeat(
         withSequence(
            withTiming(1, { duration: 400, easing: Easing.inOut(Easing.quad) }),
            withTiming(0, { duration: 350, easing: Easing.inOut(Easing.quad) }),
            withDelay(800, withTiming(0, { duration: 0 })),
         ),
         -1,
         false,
      );

      return () => {
         cancelAnimation(steamFloat);
         cancelAnimation(starTwinkle);
         cancelAnimation(foodBounce);
         cancelAnimation(potShake);
      };
   }, [steamFloat, starTwinkle, foodBounce, potShake]);

   // --- Animation Props ---

   const steam1Props = useAnimatedProps(() => {
      const v = steamFloat.value;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [5, -15])}) scale(${interpolate(v, [0, 0.5, 1], [0.95, 1.05, 0.95])})`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 0.8, 0.8, 0]),
      };
   });

   const steam2Props = useAnimatedProps(() => {
      const v = (steamFloat.value + 0.5) % 1;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [5, -15])}) scale(${interpolate(v, [0, 0.5, 1], [0.95, 1.05, 0.95])})`,
         opacity: interpolate(v, [0, 0.6, 0.6, 0], [0, 0.6, 0.6, 0]),
      };
   });

   const star1Props = useAnimatedProps(() => ({
      transform: `translate(72, 48) scale(${interpolate(starTwinkle.value, [0, 1], [0.8, 1.2])}) rotate(${interpolate(starTwinkle.value, [0, 1], [0, 45])}) translate(-72, -48)`,
      opacity: interpolate(starTwinkle.value, [0, 1], [0.4, 0.8]),
   }));

   const star2Props = useAnimatedProps(() => ({
      transform: `translate(150, 60) scale(${interpolate(starTwinkle.value, [0, 1], [1.1, 0.7])}) rotate(${interpolate(starTwinkle.value, [0, 1], [45, 0])}) translate(-150, -60)`,
      opacity: interpolate(starTwinkle.value, [0, 1], [0.7, 0.3]),
   }));

   const star3Props = useAnimatedProps(() => ({
      transform: `translate(50, 150) scale(${interpolate(starTwinkle.value, [0, 1], [0.8, 1.1])}) rotate(${interpolate(starTwinkle.value, [0, 1], [0, -30])}) translate(-50, -150)`,
      opacity: interpolate(starTwinkle.value, [0, 1], [0.5, 0.9]),
   }));

   const foodCubeProps = useAnimatedProps(() => ({
      transform: `translate(82, 92) translate(0, ${interpolate(foodBounce.value, [0, 1], [0, -10])}) translate(-82, -92)`,
   }));

   const foodSphereProps = useAnimatedProps(() => ({
      transform: `translate(140, 90) translate(0, ${interpolate(foodBounce.value, [0, 1], [0, -14])}) translate(-140, -90)`,
   }));

   const foodGemProps = useAnimatedProps(() => ({
      transform: `translate(110, 80) translate(0, ${interpolate(foodBounce.value, [0, 1], [0, -8])}) rotate(15) translate(-110, -80)`,
   }));

   const potProps = useAnimatedProps(() => {
      const v = potShake.value;
      const scaleX = interpolate(v, [0, 0.5, 1], [1, 1.02, 1]);
      const scaleY = interpolate(v, [0, 0.5, 1], [1, 0.96, 1]);
      const rotate = interpolate(v, [0, 0.5, 1], [0, 2, 0]);
      return {
         transform: `translate(110, 146) scale(${scaleX}, ${scaleY}) rotate(${rotate}) translate(-110, -146)`,
      };
   });

   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         {/* Background base */}
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FDF8F5" />

         {/* Drop shadow / Floor */}
         <Ellipse cx={110} cy={164} rx={60} ry={12} fill="#E8DDD8" opacity={0.6} />

         {/* Steam / Aroma Clouds (Chunky Bubbles) */}
         <AnimatedPath
            d="M86 86C86 70 76 60 86 44"
            stroke="#D8E2ED"
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
            animatedProps={steam1Props}
         />
         <AnimatedCircle cx={86} cy={44} r={6} fill="#D8E2ED" animatedProps={steam1Props} />

         <AnimatedPath
            d="M134 82C134 66 144 56 134 40"
            stroke="#D8E2ED"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            animatedProps={steam2Props}
         />
         <AnimatedCircle cx={134} cy={40} r={5} fill="#D8E2ED" animatedProps={steam2Props} />

         {/* Floating Sparkles (Cute diamonds) */}
         <AnimatedPath
            d="M70 40L72 48L80 50L72 52L70 60L68 52L60 50L68 48Z"
            fill={colors.gold}
            animatedProps={star1Props}
         />
         <AnimatedPath
            d="M150 54L151 59L156 60L151 61L150 66L149 61L144 60L149 59Z"
            fill="#FFAA00"
            animatedProps={star2Props}
         />
         <AnimatedPath
            d="M50 140L51 149L60 150L51 151L50 160L49 151L40 150L49 149Z"
            fill={colors.gold}
            animatedProps={star3Props}
         />

         {/* Behind the pot items (Chunky food bubbles popping up) */}
         {/* Green Veggie Cube */}
         <AnimatedRect
            x={70}
            y={80}
            width={24}
            height={24}
            rx={8}
            fill={colors.green}
            animatedProps={foodCubeProps}
         />
         <AnimatedRect
            x={72}
            y={82}
            width={10}
            height={8}
            rx={4}
            fill="white"
            opacity={0.4}
            animatedProps={foodCubeProps}
         />

         {/* Yellow Potato/Mushroom Sphere */}
         <AnimatedCircle
            cx={140}
            cy={90}
            r={16}
            fill={colors.gold}
            animatedProps={foodSphereProps}
         />
         <AnimatedCircle
            cx={134}
            cy={84}
            r={6}
            fill="white"
            opacity={0.4}
            animatedProps={foodSphereProps}
         />

         {/* Meat/Protein gem */}
         <AnimatedRect
            x={100}
            y={70}
            width={20}
            height={20}
            rx={6}
            fill={accentColor}
            animatedProps={foodGemProps}
         />
         <AnimatedRect
            x={102}
            y={72}
            width={8}
            height={6}
            rx={3}
            fill="white"
            opacity={0.4}
            animatedProps={foodGemProps}
         />

         {/* The Chunky Pot */}
         <AnimatedG animatedProps={potProps}>
            {/* Back internal rim */}
            <Ellipse cx={110} cy={102} rx={54} ry={20} fill="#35174D" />

            {/* Thick Soup/Broth surface */}
            <Ellipse cx={110} cy={104} rx={48} ry={16} fill="#F96153" />
            <Ellipse cx={94} cy={102} rx={16} ry={6} fill="#FFA79E" opacity={0.8} />

            {/* Pot Body Base */}
            <Path d="M56 102L64 146C70 162 150 162 156 146L164 102Z" fill="#5D2689" />

            {/* Pot Highlight Core (Right side light) */}
            <Path d="M66 110L72 142C76 152 120 154 126 142L134 110Z" fill="#7535A6" opacity={0.6} />

            {/* Side chunky handles */}
            <Rect x={44} y={106} width={18} height={10} rx={5} fill="#461B69" />
            <Rect x={158} y={106} width={18} height={10} rx={5} fill="#461B69" />

            {/* Thick outer front rim */}
            <Path d="M54 102C54 114 166 114 166 102C166 106 164 118 56 118Z" fill="#8842BF" />

            {/* Glossy Front Bubbles (Reflection on pot) */}
            <Ellipse
               cx={86}
               cy={134}
               rx={8}
               ry={6}
               fill="#A25BDB"
               opacity={0.8}
               transform="rotate(-15 86 134)"
            />
            <Ellipse
               cx={98}
               cy={140}
               rx={4}
               ry={3}
               fill="#A25BDB"
               opacity={0.8}
               transform="rotate(-10 98 140)"
            />

            {/* Foreground splash drops */}
            <Circle cx={154} cy={130} r={4} fill="#F96153" />
            <Circle cx={164} cy={122} r={3} fill="#FFA79E" opacity={0.8} />
            <Circle cx={68} cy={120} r={5} fill="#F96153" />
         </AnimatedG>
      </Svg>
   );
}
