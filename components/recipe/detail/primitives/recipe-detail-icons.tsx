import Svg, { Circle, Path } from "react-native-svg";

export function TimerIcon({ size = 20, color = "white" }: { size?: number; color?: string }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.5} />
         <Path
            d="M12 7v5l3 2"
            stroke={color}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
         <Path d="M12 3V1M9 1h6" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      </Svg>
   );
}

export function YieldIcon({ size = 20, color = "white" }: { size?: number; color?: string }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M4 10c0-2 2-4 8-4s8 2 8 4v2c0 4-3 6-8 6s-8-2-8-6v-2z"
            stroke={color}
            strokeWidth={1.5}
         />
         <Path d="M12 6V3M8 4l8 0" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      </Svg>
   );
}

export function QuestIcon({ size = 20, color = "white" }: { size?: number; color?: string }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
            fill={color === "white" ? "rgba(255,255,255,0.2)" : "transparent"}
            stroke={color}
            strokeWidth={2}
         />
         <Path d="M12 7v8M9 11h6" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      </Svg>
   );
}

export function StarIcon({ size = 20, color = "white" }: { size?: number; color?: string }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path
            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            stroke={color}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
      </Svg>
   );
}
