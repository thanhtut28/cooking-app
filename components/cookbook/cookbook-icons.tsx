import Svg, { Circle, Path, Rect } from "react-native-svg";

interface IconProps {
   size: number;
   color?: string;
}

export function AllRecipesIcon({ size, color = "#58CC02" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Simple, Big, Rounded Tile Grid */}
         <Rect x={2} y={2} width={13} height={13} rx={6} fill={color} />
         <Rect x={17} y={2} width={13} height={13} rx={6} fill="#1CB0F6" />
         <Rect x={2} y={17} width={13} height={13} rx={6} fill="#FFC800" />
         <Rect x={17} y={17} width={13} height={13} rx={6} fill="#CE82FF" />

         {/* Single Bubbly Highlight */}
         <Circle cx={6} cy={6} r={1.5} fill="white" opacity={0.4} />
      </Svg>
   );
}

export function QuickMealIcon({ size, color = "#FFC800" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Big, Fat, Rounded Bolt - Reference Style */}
         <Path
            d="M21 2L10 16H18L11 30L26 12H18L21 2Z"
            fill={color}
            stroke={color}
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
         />
         {/* Simple Specular */}
         <Circle cx={21} cy={8} r={2} fill="white" opacity={0.3} />
      </Svg>
   );
}

export function DifficultyIcon({ size, color = "#1CB0F6" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Fat Bubbly Droplet */}
         <Path
            d="M16 2C16 2 4 12 4 21C4 27.6 9.4 30 16 30C22.6 30 28 27.6 28 21C28 12 16 2 16 2Z"
            fill={color}
         />
         <Circle cx={12} cy={16} r={3} fill="white" opacity={0.3} />
      </Svg>
   );
}

export function CuisineIcon({ size, color = "#CE82FF" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Puffy Chef Hat - Simple & Chunky */}
         <Rect x={4} y={22} width={24} height={8} rx={4} fill={color} />
         <Circle cx={10} cy={15} r={8} fill={color} />
         <Circle cx={16} cy={10} r={9} fill={color} />
         <Circle cx={22} cy={15} r={8} fill={color} />

         <Circle cx={14} cy={7} r={2.5} fill="white" opacity={0.3} />
      </Svg>
   );
}

export function CollectionIcon({ size, color = "#FF7F6B" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Big Bubbly Folder */}
         <Rect x={2} y={8} width={28} height={20} rx={8} fill={color} />
         <Path d="M2 12C2 8 5 6 9 6H14L18 12H2Z" fill={color} />
         <Rect x={7} y={11} width={18} height={3} rx={1.5} fill="white" opacity={0.3} />
      </Svg>
   );
}

export function StarIcon({ size, color = "#FFC800" }: IconProps) {
   return (
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
         {/* Stubby Star - Simple Shape */}
         <Path
            d="M16 2L20 12H30L22 19L24 30L16 24L8 30L10 19L2 12H12L16 2Z"
            fill={color}
            stroke={color}
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
         />
         <Circle cx={16} cy={10} r={2.5} fill="white" opacity={0.3} />
      </Svg>
   );
}
