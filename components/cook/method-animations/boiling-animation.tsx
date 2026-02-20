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

const AnimatedG = Animated.createAnimatedComponent(G);

export function BoilingAnimation({ accentColor }: { accentColor: string }) {
   const potShake = useSharedValue(0);
   const waveRoll = useSharedValue(0);
   const bubblePop1 = useSharedValue(0);
   const bubblePop2 = useSharedValue(0);
   const steamDrift = useSharedValue(0);

   useEffect(() => {
      // Intense trembling of the pot due to heat
      potShake.value = withRepeat(
         withSequence(
            withTiming(1, { duration: 80, easing: Easing.linear }),
            withTiming(0, { duration: 80, easing: Easing.linear }),
         ),
         -1,
         false,
      );

      // Smooth side-to-side rolling of the water
      waveRoll.value = withRepeat(
         withTiming(1, { duration: 600, easing: Easing.inOut(Easing.sin) }),
         -1,
         true,
      );

      // Bubbles eagerly popping out
      bubblePop1.value = withRepeat(
         withSequence(
            withDelay(
               200,
               withTiming(1, { duration: 350, easing: Easing.bezier(0.34, 1.56, 0.64, 1) }),
            ),
            withTiming(0, { duration: 250, easing: Easing.in(Easing.quad) }),
            withDelay(400, withTiming(0, { duration: 0 })),
         ),
         -1,
         false,
      );

      bubblePop2.value = withRepeat(
         withSequence(
            withDelay(
               600,
               withTiming(1, { duration: 400, easing: Easing.bezier(0.34, 1.56, 0.64, 1) }),
            ),
            withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) }),
            withDelay(200, withTiming(0, { duration: 0 })),
         ),
         -1,
         false,
      );

      // Thick cartoon steam slowly floating up
      steamDrift.value = withRepeat(
         withTiming(1, { duration: 2000, easing: Easing.linear }),
         -1,
         false,
      );

      return () => {
         cancelAnimation(potShake);
         cancelAnimation(waveRoll);
         cancelAnimation(bubblePop1);
         cancelAnimation(bubblePop2);
         cancelAnimation(steamDrift);
      };
   }, [potShake, waveRoll, bubblePop1, bubblePop2, steamDrift]);

   // The Pot rattles rapidly
   const potProps = useAnimatedProps(() => {
      const v = potShake.value;
      const tx = interpolate(v, [0, 1], [-1.5, 1.5]);
      const ty = interpolate(v, [0, 1], [-0.5, 0.5]);
      return {
         transform: `translate(110, 120) translate(${tx}, ${ty}) translate(-110, -120)`,
      };
   });

   // The water rocks back and forth deeply
   const waterProps = useAnimatedProps(() => {
      const v = waveRoll.value;
      const tx = interpolate(v, [0, 1], [-6, 6]);
      const skew = interpolate(v, [0, 1], [-8, 8]);
      return {
         transform: `translate(110, 100) skewX(${skew}) translate(${tx}, 0) translate(-110, -100)`,
      };
   });

   // Solid chunky bubbles bouncing up
   const bubble1Props = useAnimatedProps(() => {
      const v = bubblePop1.value;
      return {
         transform: `translate(80, 100) translate(0, ${interpolate(v, [0, 1], [0, -30])}) scale(${interpolate(v, [0, 1], [0.5, 1.2])}) translate(-80, -100)`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
      };
   });

   const bubble2Props = useAnimatedProps(() => {
      const v = bubblePop2.value;
      return {
         transform: `translate(140, 96) translate(0, ${interpolate(v, [0, 1], [0, -36])}) scale(${interpolate(v, [0, 1], [0.5, 1.5])}) translate(-140, -96)`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
      };
   });

   // Smooth flat steam rising
   const steam1Props = useAnimatedProps(() => {
      const v = steamDrift.value;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [15, -25])}) scale(${interpolate(v, [0, 0.5, 1], [0.95, 1.05, 0.95])})`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
      };
   });

   const steam2Props = useAnimatedProps(() => {
      const v = (steamDrift.value + 0.5) % 1;
      return {
         transform: `translate(0, ${interpolate(v, [0, 1], [15, -25])}) scale(${interpolate(v, [0, 0.5, 1], [0.9, 1.1, 0.9])})`,
         opacity: interpolate(v, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
      };
   });

   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         {/* Background base */}
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FDF8F5" />

         {/* Drop shadow / Floor */}
         <Ellipse cx={110} cy={168} rx={66} ry={14} fill="#E8DDD8" opacity={0.6} />

         {/* Back Drift Steam */}
         <AnimatedG animatedProps={steam2Props}>
            <Circle cx={130} cy={40} r={16} fill="white" />
            <Circle cx={146} cy={50} r={12} fill="white" />
            <Circle cx={116} cy={54} r={10} fill="white" />
         </AnimatedG>

         {/* The Gamified Flat Pot */}
         <AnimatedG animatedProps={potProps}>
            {/* Dark inner rim */}
            <Ellipse cx={110} cy={100} rx={60} ry={20} fill="#7A2222" />

            {/* Boiling Water inside */}
            <AnimatedG animatedProps={waterProps}>
               {/* Deep water base */}
               <Ellipse cx={110} cy={108} rx={54} ry={16} fill="#3B82F6" />
               {/* Flat wave highlight */}
               <Ellipse cx={110} cy={104} rx={48} ry={12} fill="#60A5FA" />
               <Ellipse cx={104} cy={100} rx={32} ry={6} fill="#93C5FD" />

               {/* Rolling surface bumps */}
               <Circle cx={86} cy={106} r={10} fill="#60A5FA" />
               <Circle cx={130} cy={102} r={8} fill="#93C5FD" />
            </AnimatedG>

            {/* Front body of Pot (Cute, chunky Red pot) */}
            <Path d="M50 100 C50 160 64 174 110 174 C156 174 170 160 170 100 Z" fill={colors.red} />

            {/* Flat Hard Shadow for Duolingo 3D effect */}
            <Path
               d="M50 100 C50 160 64 174 110 174 C156 174 170 160 170 100 C170 150 146 164 110 164 C74 164 50 150 50 100 Z"
               fill="#991B1B"
            />

            {/* Flat Rim border */}
            <Ellipse
               cx={110}
               cy={100}
               rx={64}
               ry={22}
               fill="none"
               stroke={colors.red}
               strokeWidth={8}
            />
            <Ellipse
               cx={110}
               cy={100}
               rx={64}
               ry={22}
               fill="none"
               stroke="#FCA5A5"
               strokeWidth={2}
            />

            {/* Chunky Flat Handles */}
            <Rect x={34} y={116} width={18} height={12} rx={6} fill={colors.red} />
            <Rect x={168} y={116} width={18} height={12} rx={6} fill={colors.red} />
            {/* Handle shadows */}
            <Path d="M34 122 v 0 a 6 6 0 0 0 6 6 h 6 a 6 6 0 0 0 6 -6 Z" fill="#991B1B" />
            <Path d="M168 122 v 0 a 6 6 0 0 0 6 6 h 6 a 6 6 0 0 0 6 -6 Z" fill="#991B1B" />
         </AnimatedG>

         {/* Exciting Flat Bubbles popping out */}
         <AnimatedG animatedProps={bubble1Props}>
            <Circle cx={0} cy={0} r={10} fill="#93C5FD" />
            <Circle cx={-2} cy={-2} r={4} fill="white" />
         </AnimatedG>

         <AnimatedG animatedProps={bubble2Props}>
            <Circle cx={0} cy={0} r={14} fill="#60A5FA" />
            <Circle cx={-2} cy={-4} r={6} fill="#93C5FD" />
            <Circle cx={-4} cy={-6} r={3} fill="white" />
         </AnimatedG>

         {/* Foreground Thick Steam Clouds (Flat white overlapping circles) */}
         <AnimatedG animatedProps={steam1Props}>
            <Circle cx={80} cy={60} r={20} fill="white" />
            <Circle cx={100} cy={66} r={14} fill="white" />
            <Circle cx={64} cy={70} r={12} fill="white" />
            <Circle cx={86} cy={44} r={16} fill="white" />
         </AnimatedG>
      </Svg>
   );
}
