import Svg, { Line, Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";

export function GrillingAnimation({ accentColor }: { accentColor: string }) {
   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FFF3EC" />
         {/* Flames under grill */}
         <Path
            d="M78 156C80 148 76 142 80 136"
            stroke={colors.red}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.6}
         />
         <Path
            d="M98 158C100 150 96 144 100 138"
            stroke={colors.gold}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.5}
         />
         <Path
            d="M118 156C120 148 116 142 120 136"
            stroke={colors.red}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.55}
         />
         <Path
            d="M138 158C140 150 136 144 140 138"
            stroke={colors.gold}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.45}
         />
         {/* Grill body */}
         <Rect x={58} y={90} width={104} height={56} rx={14} fill="#34363C" />
         {[0, 1, 2, 3, 4].map(offset => (
            <Line
               key={offset}
               x1={68 + offset * 20}
               y1={94}
               x2={68 + offset * 20}
               y2={142}
               stroke="#555862"
               strokeWidth={4}
            />
         ))}
         {/* Food items */}
         <Path
            d="M76 100L144 100"
            stroke="#FF8B59"
            strokeWidth={10}
            strokeLinecap="round"
            opacity={0.7}
         />
         <Path d="M76 118L142 118" stroke={accentColor} strokeWidth={8} strokeLinecap="round" />
         {/* Grill marks on food */}
         <Line x1={85} y1={96} x2={85} y2={104} stroke="#CC6030" strokeWidth={1.5} opacity={0.4} />
         <Line
            x1={105}
            y1={96}
            x2={105}
            y2={104}
            stroke="#CC6030"
            strokeWidth={1.5}
            opacity={0.4}
         />
         <Line
            x1={125}
            y1={96}
            x2={125}
            y2={104}
            stroke="#CC6030"
            strokeWidth={1.5}
            opacity={0.4}
         />
         {/* Smoke wisps */}
         <Path
            d="M88 82C90 74 86 68 88 60"
            stroke="#D4D8E0"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.35}
         />
         <Path
            d="M130 78C132 70 128 64 130 56"
            stroke="#D4D8E0"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.3}
         />
         {/* Legs */}
         <Path d="M70 146L66 166M150 146L154 166" stroke="#555862" strokeWidth={7} />
      </Svg>
   );
}
