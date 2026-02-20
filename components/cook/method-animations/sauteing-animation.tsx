import Svg, { Circle, Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";

export function SauteingAnimation({ accentColor }: { accentColor: string }) {
   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#FFF7EE" />
         {/* Motion lines */}
         <Path
            d="M48 96C42 92 38 96 32 94"
            stroke="#D4D8E0"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.3}
         />
         <Path
            d="M52 106C46 102 42 106 36 104"
            stroke="#D4D8E0"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.25}
         />
         {/* Tossed food particles */}
         <Circle cx={82} cy={88} r={4} fill={colors.green} opacity={0.6} />
         <Circle cx={100} cy={82} r={3} fill={accentColor} opacity={0.5} />
         <Circle cx={120} cy={86} r={3.5} fill={colors.gold} opacity={0.5} />
         {/* Pan body */}
         <Path d="M44 132C62 102 158 102 176 132Z" fill="#485264" />
         <Path d="M58 126C74 110 146 110 162 126Z" fill="#6E7B91" />
         <Rect x={166} y={120} width={38} height={10} rx={5} fill="#5C6675" />
         {/* Food in pan */}
         <Circle cx={92} cy={114} r={7} fill={colors.green} />
         <Circle cx={108} cy={108} r={6} fill={accentColor} />
         <Circle cx={126} cy={113} r={7} fill={colors.gold} />
         <Circle cx={110} cy={118} r={4} fill={colors.red} opacity={0.7} />
         {/* Steam */}
         <Path
            d="M90 96C92 88 88 82 90 74"
            stroke="#D4D8E0"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.35}
         />
         <Path
            d="M130 94C132 86 128 80 130 72"
            stroke="#D4D8E0"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.3}
         />
      </Svg>
   );
}
