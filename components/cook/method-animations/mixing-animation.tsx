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

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

export function MixingAnimation({ accentColor }: { accentColor: string }) {
   const stirLoop = useSharedValue(0);
   const splashPop = useSharedValue(0);

   useEffect(() => {
      // Rapid, energetic circular stirring loop
      stirLoop.value = withRepeat(
         withTiming(1, { duration: 600, easing: Easing.linear }),
         -1,
         false, // Continuous circle for stirring
      );

      // Splashes excitedly flying out
      splashPop.value = withRepeat(
         withSequence(
            withTiming(1, { duration: 400, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) }),
            withDelay(200, withTiming(0, { duration: 0 })),
         ),
         -1,
         false,
      );

      return () => {
         cancelAnimation(stirLoop);
         cancelAnimation(splashPop);
      };
   }, [stirLoop, splashPop]);

   // The Spoon stirs vigorously in a wide elliptical orbit
   const spoonProps = useAnimatedProps(() => {
      const v = stirLoop.value;
      const xOffset = Math.sin(v * Math.PI * 2) * 24;
      const yOffset = Math.cos(v * Math.PI * 2) * 10;
      const rotate = Math.sin(v * Math.PI * 2) * 15;
      return {
         transform: `translate(110, 40) rotate(${rotate}) translate(-110, -40) translate(${xOffset}, ${yOffset})`,
      };
   });

   // The Bowl catches some of the kinetic energy and wobbles
   const bowlProps = useAnimatedProps(() => {
      const v = stirLoop.value;
      const rotate = interpolate(v, [0, 1], [-3, 3]);
      return {
         transform: `translate(110, 140) rotate(${rotate}) translate(-110, -140)`,
      };
   });

   // The batter sloshes side to side opposite to the spoon push
   const batterProps = useAnimatedProps(() => {
      const v = stirLoop.value;
      const tx = interpolate(v, [0, 1], [8, -8]);
      const skew = interpolate(v, [0, 1], [-10, 10]);
      return {
         transform: `translate(110, 120) skewX(${skew}) translate(${tx}, 0) translate(-110, -120)`,
      };
   });

   // High energy splashes based on the stir extremes
   const splash1Props = useAnimatedProps(() => ({
      transform: `translate(70, 110) translate(${interpolate(splashPop.value, [0, 1], [0, -25])}, ${interpolate(splashPop.value, [0, 1], [0, -30])}) scale(${interpolate(splashPop.value, [0, 1], [0.5, 1.2])}) translate(-70, -110)`,
      opacity: interpolate(splashPop.value, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
   }));

   const splash2Props = useAnimatedProps(() => ({
      transform: `translate(150, 100) translate(${interpolate(splashPop.value, [0, 1], [20, 35])}, ${interpolate(splashPop.value, [0, 1], [0, -20])}) scale(${interpolate(splashPop.value, [0, 1], [0.8, 1.5])}) translate(-150, -100)`,
      opacity: interpolate(splashPop.value, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
   }));

   // Swirling motion lines to give excitement
   const swooshProps = useAnimatedProps(() => {
      const v = stirLoop.value;
      return {
         opacity: interpolate(v, [0, 0.5, 1], [0.1, 0.6, 0.1]),
         transform: `translate(110, 120) scale(${interpolate(v, [0, 1], [0.9, 1.1])}) translate(-110, -120)`,
      };
   });

   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         {/* Background base */}
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FDF8F5" />

         {/* Drop shadow / Floor */}
         <Ellipse cx={110} cy={168} rx={66} ry={14} fill="#E8DDD8" opacity={0.6} />

         {/* Excitement Action Lines */}
         <AnimatedEllipse
            cx={110}
            cy={120}
            rx={76}
            ry={24}
            stroke={accentColor}
            strokeWidth={4}
            fill="none"
            animatedProps={swooshProps}
            strokeDasharray="20 40"
            strokeLinecap="round"
         />

         <AnimatedG animatedProps={bowlProps}>
            {/* Back inner edge of the big chunky bowl */}
            <Path d="M40 100 C40 160 60 170 110 170 C160 170 180 160 180 100 Z" fill="#9CA3AF" />
            <Ellipse cx={110} cy={100} rx={70} ry={22} fill="#6B7280" />

            {/* Sloshing Batter inside */}
            <AnimatedG animatedProps={batterProps}>
               <Ellipse cx={110} cy={114} rx={60} ry={16} fill={accentColor} opacity={0.8} />
               <Ellipse cx={110} cy={110} rx={52} ry={14} fill={accentColor} opacity={0.9} />
               <Ellipse cx={104} cy={106} rx={36} ry={10} fill="#FFF" opacity={0.4} />

               {/* Chunks in the batter */}
               <Circle cx={86} cy={114} r={6} fill={colors.gold} opacity={0.9} />
               <Circle cx={134} cy={108} r={8} fill={colors.green} opacity={0.8} />
            </AnimatedG>

            {/* The Wooden Spoon (stirs vigorously) */}
            <AnimatedRect
               x={104}
               y={20}
               width={12}
               height={100}
               rx={6}
               fill="#D97706"
               animatedProps={spoonProps}
            />
            <AnimatedRect
               x={104}
               y={20}
               width={6}
               height={100}
               rx={3}
               fill="#F59E0B"
               animatedProps={spoonProps}
            />

            {/* Thick spoon head/paddle */}
            <AnimatedEllipse cx={110} cy={120} rx={22} ry={30} fill="#D97706" animatedProps={spoonProps} />
            <AnimatedEllipse cx={106} cy={118} rx={14} ry={24} fill="#F59E0B" animatedProps={spoonProps} />
            <AnimatedEllipse
               cx={114}
               cy={124}
               rx={6}
               ry={14}
               fill="#B45309"
               opacity={0.6}
               animatedProps={spoonProps}
            />

            {/* Batter stuck to the spoon */}
            <AnimatedEllipse
               cx={110}
               cy={138}
               rx={16}
               ry={8}
               fill={accentColor}
               animatedProps={spoonProps}
            />
            <AnimatedCircle cx={114} cy={144} r={4} fill={accentColor} animatedProps={spoonProps} />

            {/* Front body of the Bowl */}
            <Path
               d="M40 100 C40 160 60 170 110 170 C160 170 180 160 180 100 Z"
               fill="#F3F4F6"
               opacity={0.9}
            />

            {/* Front Glossy Highlight for 3D Volume */}
            <Path
               d="M50 110 C50 150 70 156 110 156 C150 156 170 150 174 110 C160 150 90 154 50 110 Z"
               fill="white"
               opacity={0.6}
            />

            {/* Bowl Base/Foot */}
            <Rect x={70} y={166} width={80} height={10} rx={5} fill="#D1D5DB" />
            <Rect x={74} y={168} width={72} height={4} rx={2} fill="#9CA3AF" />

            {/* Adorable shiny specks on the bowl */}
            <Circle cx={156} cy={134} r={5} fill="white" opacity={0.7} />
            <Circle cx={166} cy={122} r={3} fill="white" opacity={0.7} />
         </AnimatedG>

         {/* Exciting Splashes popping out */}
         <AnimatedG animatedProps={splash1Props}>
            <Circle cx={0} cy={0} r={6} fill={accentColor} />
            <Circle cx={4} cy={4} r={2} fill="white" opacity={0.6} />
         </AnimatedG>

         <AnimatedG animatedProps={splash2Props}>
            <Ellipse cx={0} cy={0} rx={5} ry={8} fill={accentColor} transform="rotate(30)" />
            <Circle cx={-2} cy={-2} r={2} fill="white" opacity={0.6} />
         </AnimatedG>
      </Svg>
   );
}
