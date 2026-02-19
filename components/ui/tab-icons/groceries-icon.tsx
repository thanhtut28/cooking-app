import { useEffect } from "react";
import Animated, {
   Easing,
   useAnimatedStyle,
   useSharedValue,
   withSequence,
   withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

interface TabIconProps {
   color: string;
   size: number;
   focused: boolean;
}

// Toybox Premium Metal Palette
const ACTIVE_MAIN = "#B8C1CC";
const ACTIVE_SHADOW = "#7888A0";
const ACTIVE_LIGHT = "#F0F4F8";
const ACTIVE_STEEL = "#8898B0";

const INACTIVE_MAIN = "#B0B0B0";
const INACTIVE_SHADOW = "#8A8A8A";
const INACTIVE_LIGHT = "#D0D0D0";
const INACTIVE_STEEL = "#A0A0A0";

export function GroceriesIcon({ size, focused }: TabIconProps) {
   const scale = useSharedValue(1);

   useEffect(() => {
      if (focused) {
         scale.value = withSequence(
            withTiming(0.92, { duration: 60, easing: Easing.out(Easing.ease) }),
            withTiming(1, { duration: 100, easing: Easing.out(Easing.ease) }),
         );
      }
   }, [focused, scale]);

   const containerStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
   }));

   const main = focused ? ACTIVE_MAIN : INACTIVE_MAIN;
   const shadow = focused ? ACTIVE_SHADOW : INACTIVE_SHADOW;
   const light = focused ? ACTIVE_LIGHT : INACTIVE_LIGHT;
   const steel = focused ? ACTIVE_STEEL : INACTIVE_STEEL;

   return (
      <Animated.View style={containerStyle}>
         <Svg width={size} height={size} viewBox="0 0 32 32">
            {/* Unified Silhouette Shadow (Prevents the "Double Line" look of translated strokes) */}
            <G transform="translate(0,3)" opacity={0.8}>
               {/* This path represents the solid 'ledge' of the entire cart frame & basket */}
               <Path d="M4 7H10L13.5 10H30L27 21H13.5L13.5 24H28V26H13.5L10 7H4V7Z" fill={shadow} />
               <Circle cx={13.5} cy={27.5} r={3.5} fill={shadow} />
               <Circle cx={24.5} cy={27.5} r={3.5} fill={shadow} />
            </G>

            {/* Main Cart Structure */}

            {/* Frame & Handle (Thick, rounded paths like your reference) */}
            <Path
               d="M4 7H10L13.5 24H28"
               stroke={steel}
               strokeWidth={3}
               strokeLinecap="round"
               strokeLinejoin="round"
               fill="none"
            />

            {/* Basket Cage - Using a semi-transparent fill to give it body without being a solid wall */}
            <Path d="M10.5 10H30L27 21H14L10.5 10Z" fill={main} opacity={0.9} />

            {/* Basket Wire Detail (Hollow Cage Look) */}
            <G>
               {/* Basket Rim */}
               <Path
                  d="M10.5 10H30L27 21H14L10.5 10Z"
                  stroke={shadow}
                  strokeWidth={1.2}
                  fill="none"
               />
               {/* Vertical Wires */}
               <Path
                  d="M16 10V21M21 10V21M26 10V21"
                  stroke={shadow}
                  strokeWidth={1}
                  opacity={0.3}
               />
               {/* Horizontal Wire */}
               <Path d="M12 15.5H28.5" stroke={shadow} strokeWidth={1} opacity={0.3} />
            </G>

            {/* Highlights for "Metal" feel */}
            <Path
               d="M11.5 11H29"
               stroke={light}
               strokeWidth={1.5}
               strokeLinecap="round"
               opacity={0.6}
            />

            {/* Glossy Sheen */}
            <Rect x={12} y={12} width={2.5} height={6} rx={1} fill={light} opacity={0.4} />

            {/* Wheels (Proper detailed toy-wheels) */}
            <Circle cx={13.5} cy={27.5} r={3.5} fill={steel} />
            <Circle cx={13.5} cy={27.5} r={1.5} fill={shadow} />
            <Circle cx={24.5} cy={27.5} r={3.5} fill={steel} />
            <Circle cx={24.5} cy={27.5} r={1.5} fill={shadow} />
         </Svg>
      </Animated.View>
   );
}
