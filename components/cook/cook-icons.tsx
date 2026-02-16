import Svg, {
   Circle,
   Defs,
   Ellipse,
   G,
   Path,
   RadialGradient,
   Rect,
   Stop,
} from "react-native-svg";

import { colors } from "@/constants/colors";

interface IconProps {
   size: number;
   color?: string;
   detailColor?: string;
}

/**
 * Super Gamified Link Icon.
 * Features a "Power Glow" background, chunky interlocking links with
 * volume highlights, and floating energy particles.
 */
export function LinkFilledIcon({ size, color = "white", detailColor }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
         <Defs>
            <RadialGradient id="linkGlow" cx="50%" cy="50%" rx="50%" ry="50%">
               <Stop offset="0%" stopColor={color} stopOpacity="0.25" />
               <Stop offset="100%" stopColor={color} stopOpacity="0" />
            </RadialGradient>
         </Defs>
         {/* Background Aura */}
         <Circle cx="32" cy="32" r="28" fill="url(#linkGlow)" />

         {/* Back Link */}
         <Path
            d="M38 20H20C15.58 20 12 23.58 12 28V32C12 36.42 15.58 40 20 40H38C42.42 40 46 36.42 46 32V28C46 23.58 42.42 20 38 20Z"
            fill={color}
            opacity={0.4}
         />

         {/* Front Link */}
         <G transform="translate(6, 4)">
            <Path
               d="M38 22H20C15.58 22 12 25.58 12 30V34C12 38.42 15.58 42 20 42H38C42.42 42 46 38.42 46 34V30C46 25.58 42.42 22 38 22Z"
               fill={color}
            />
            {/* Shine highlight */}
            <Path
               d="M20 25H38C40.21 25 42 26.79 42 29V30C42 27.79 40.21 26 38 26H20C17.79 26 16 27.79 16 30V29C16 26.79 17.79 25 20 25Z"
               fill="white"
               opacity={0.3}
            />
         </G>

         {/* Detail center link */}
         {detailColor && <Rect x={28} y={30} width={12} height={4} rx={2} fill={detailColor} />}

         {/* Floating Sparkles */}
         <Circle cx="48" cy="18" r="2" fill="white" />
         <Path
            d="M14 18L16 20M14 20L16 18"
            stroke="white"
            strokeWidth={1.5}
            strokeLinecap="round"
         />
      </Svg>
   );
}

/**
 * Super Gamified Book Icon.
 * Features a "Legendary Tome" feel with fluttering pages,
 * glowing symbols, and a magical bookmark.
 */
export function BookFilledIcon({ size, color = "white", detailColor }: IconProps) {
   const primary = color;
   const secondary = detailColor || colors.gold;
   return (
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
         {/* Magical Aura */}
         <Path
            d="M10 12C10 9.79 11.79 8 14 8H32V52C32 54.21 30.21 56 28 56H14C11.79 56 10 54.21 10 52V12Z"
            fill={primary}
            opacity={0.25}
         />
         {/* Main Book Body */}
         <Path d="M32 8H50C52.21 8 54 9.79 54 12V52C54 54.21 52.21 56 50 56H32V8Z" fill={primary} />
         {/* Front Page Edge Detail */}
         <Path
            d="M50 10H34V54H50C51.1 54 52 53.1 52 52V12C52 10.9 51.1 10 50 10Z"
            fill="white"
            opacity={0.15}
         />
         {/* Thick Reinforced Spine */}
         <Rect x={28} y={8} width={8} height={48} rx={4} fill={secondary} />
         <Rect x={30} y={15} width={4} height={2} rx={1} fill="rgba(255,255,255,0.4)" />

         {/* Magical Bookmark */}
         <Path d="M40 8V28L44 24L48 28V8H40Z" fill={secondary} />
         <Path d="M42 8V24L44 22L46 24V8H42Z" fill="white" opacity={0.2} />

         {/* Symbols on front cover */}
         <Circle cx="44" cy="40" r="4" stroke="white" strokeWidth={3} opacity={0.3} />
         <Path d="M40 40H48" stroke="white" strokeWidth={2} strokeLinecap="round" opacity={0.3} />

         {/* Floating Magic Particles */}
         <Circle cx="15" cy="15" r="1.5" fill="white" />
         <Circle cx="55" cy="20" r="2" fill={secondary} opacity={0.6} />
      </Svg>
   );
}

/**
 * Super Gamified Wand Icon.
 * Features a burst of magical energy, star particles,
 * and a faceted wand shaft.
 */
export function WandFilledIcon({ size, color = "white", detailColor }: IconProps) {
   const glow = detailColor || "white";
   return (
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
         {/* Shaft with texture */}
         <Path d="M12 52L16 48L44 20L48 24L20 52L16 56L12 52Z" fill={color} />
         <Path
            d="M18 48L40 26"
            stroke="white"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.3}
         />

         {/* Wand Tip Glow */}
         <Path d="M44 20L50 14L56 20L50 26L44 20Z" fill={color} opacity={0.6} />

         {/* Central Star Burst */}
         <G transform="translate(50, 14)">
            <Path
               d="M0 -12C0.5 -4 4 -0.5 12 0C4 0.5 0.5 4 0 12C-0.5 4 -4 0.5 -12 0C-4 -0.5 -0.5 -4 0 -12Z"
               fill={glow}
            />
            <Circle cx="0" cy="0" r="4" fill="white" />
         </G>

         {/* Orbital Sparkles */}
         <Circle cx="35" cy="15" r="2.5" fill={glow} opacity={0.8} />
         <Circle cx="55" cy="35" r="2" fill="white" opacity={0.6} />
         <Circle cx="42" cy="42" r="1.5" fill={glow} opacity={0.4} />

         {/* Motion Wisps */}
         <Path
            d="M58 8C55 12 52 14 48 15"
            stroke="white"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.3}
         />
      </Svg>
   );
}

/**
 * Super Gamified Dice Icon.
 * Features a dynamic isometric roll, glowing inset dots,
 * and speed/impact effects.
 */
export function DiceFilledIcon({ size, color = "white", detailColor }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
         {/* Impact Ring / Shadow */}
         <Ellipse cx="32" cy="52" rx="18" ry="4" fill="black" opacity={0.1} />

         {/* Main Dice Body (Layered for volume) */}
         <Rect x={18} y={18} width={34} height={34} rx={8} fill={color} opacity={0.3} />
         <Rect x={12} y={12} width={34} height={34} rx={8} fill={color} />

         {/* Top Edge Gloss */}
         <Path
            d="M20 12H38C41.31 12 44 14.69 44 18V19C44 16.79 42.21 15 40 15H16C13.79 15 12 16.79 12 19V18C12 14.69 14.69 12 18 12Z"
            fill="white"
            opacity={0.4}
         />

         {/* Glowing Dots */}
         <G>
            <Circle cx={20} cy={20} r={3.5} fill={detailColor || "white"} />
            <Circle cx={38} cy={20} r={3.5} fill={detailColor || "white"} />
            <Circle cx={29} cy={29} r={3.5} fill={detailColor || "white"} />
            <Circle cx={20} cy={38} r={3.5} fill={detailColor || "white"} />
            <Circle cx={38} cy={38} r={3.5} fill={detailColor || "white"} />
         </G>

         {/* Speed Lines */}
         <Path
            d="M8 8L12 12M5 15L9 19"
            stroke="white"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.4}
         />
         <Path
            d="M56 56L52 52M59 49L55 45"
            stroke="white"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.4}
         />
      </Svg>
   );
}
