import Svg, { Circle, Path, Rect } from "react-native-svg";

interface IconProps {
   size: number;
   color?: string;
   detailColor?: string;
}

export function LinkFilledIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Ultra-Chunky Rounded Links */}
         <Path
            d="M22 10H14C11 10 9 12 9 15V17C9 20 11 22 14 22H22C25 22 27 20 27 17V15C27 12 25 10 22 10Z"
            fill={color}
            opacity={0.3}
         />
         <Path
            d="M18 14H10C7 14 5 16 5 19V21C5 24 7 26 10 26H18C21 26 23 24 23 21V19C23 16 21 14 18 14Z"
            fill={color}
         />
         {/* Chunky Highlight */}
         <Rect x={8} y={16} width={6} height={2} rx={1} fill="white" opacity={0.3} />
      </Svg>
   );
}

export function BookFilledIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Main Book Body (Cover) */}
         <Rect x={8} y={4} width={18} height={24} rx={5} fill={color} />

         {/* The Spine - Rounded and thick with detail bands */}
         <Path d="M6 4H12V28H6C4.34315 28 3 26.6569 3 25V7C3 5.34315 4.34315 4 6 4Z" fill={color} />
         {/* Spine Detail Bands */}
         <Rect x={3} y={8} width={9} height={1.5} rx={0.75} fill="white" opacity={0.2} />
         <Rect x={3} y={15} width={9} height={1.5} rx={0.75} fill="white" opacity={0.2} />
         <Rect x={3} y={22} width={9} height={1.5} rx={0.75} fill="white" opacity={0.2} />

         {/* Page Block - Slightly recessed from the cover */}
         <Rect x={12} y={6} width={12} height={20} rx={3} fill="white" opacity={0.3} />

         {/* High-Contrast Page Line */}
         <Rect x={12} y={6} width={1} height={20} fill="black" opacity={0.1} />

         {/* Prominent Recipe Bookmark/Ribbon */}
         <Path d="M17 4V16L20 14L23 16V4H17Z" fill="white" opacity={0.6} />

         {/* Spine Rim Light */}
         <Rect x={4} y={7} width={1} height={18} rx={0.5} fill="white" opacity={0.4} />
      </Svg>
   );
}

export function WandFilledIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Chunky Bubbly Wand */}
         <Path d="M6 26L10 22L20 12L24 16L14 26L10 30L6 26Z" fill={color} />
         {/* Big Puffy Sparkle */}
         <Path
            d="M24 10C24.5 6 27 3.5 31 3C27 3.5 24.5 6 24 10C23.5 6 21 3.5 17 3C21 3.5 23.5 6 24 10Z"
            fill={color}
         />
         <Circle cx={24} cy={10} r={3} fill="white" opacity={0.4} />
      </Svg>
   );
}

export function DiceFilledIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Fat Rounded Die */}
         <Rect x={4} y={8} width={24} height={24} rx={8} fill={color} opacity={0.3} />
         <Rect x={4} y={4} width={24} height={24} rx={8} fill={color} />

         {/* Big Rounded Dots */}
         <Circle cx={10} cy={10} r={2.5} fill="white" opacity={0.5} />
         <Circle cx={22} cy={10} r={2.5} fill="white" opacity={0.5} />
         <Circle cx={16} cy={16} r={2.5} fill="white" opacity={0.5} />
         <Circle cx={10} cy={22} r={2.5} fill="white" opacity={0.5} />
         <Circle cx={22} cy={22} r={2.5} fill="white" opacity={0.5} />
      </Svg>
   );
}
export function FridgeFilledIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Main Fridge Body - Chunky and tall */}
         <Rect x={6} y={3} width={20} height={26} rx={5} fill={color} />

         {/* Upper Freezer Door Split Line */}
         <Rect x={6} y={13} width={20} height={1.5} fill="black" opacity={0.1} />

         {/* Chunky Handles - Rounded and prominent */}
         {/* Freezer Handle */}
         <Rect x={21} y={7} width={2.5} height={4} rx={1.25} fill="white" opacity={0.4} />
         {/* Fridge Handle */}
         <Rect x={21} y={16} width={2.5} height={6} rx={1.25} fill="white" opacity={0.4} />

         {/* Side Depth Shadow */}
         <Rect x={5} y={4} width={1} height={24} rx={0.5} fill="black" opacity={0.05} />

         {/* Reflection/Gloss Highlight */}
         <Rect x={8} y={5} width={1.5} height={6} rx={0.75} fill="white" opacity={0.2} />
         <Rect x={8} y={16} width={1.5} height={8} rx={0.75} fill="white" opacity={0.2} />
      </Svg>
   );
}

export function PlayArrowIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         <Path d="M10 6L26 16L10 26V6Z" fill={color} />
      </Svg>
   );
}

export function StarFilledIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         <Path d="M16 2L20 12H30L22 18L25 28L16 22L7 28L10 18L2 12H12L16 2Z" fill={color} />
      </Svg>
   );
}

export function PauseIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         <Rect x={10} y={8} width={4} height={16} rx={1} fill={color} />
         <Rect x={18} y={8} width={4} height={16} rx={1} fill={color} />
      </Svg>
   );
}

export function StopIcon({ size, color = "white" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         <Rect x={8} y={8} width={16} height={16} rx={2} fill={color} />
      </Svg>
   );
}
