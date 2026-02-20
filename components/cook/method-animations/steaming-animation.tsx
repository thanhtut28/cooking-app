import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

export function SteamingAnimation() {
   return (
      <Svg viewBox="0 0 220 220" width="100%" height="100%">
         <Rect x={0} y={0} width={220} height={220} rx={36} fill="#F2FBF7" />
         {/* Large steam clouds */}
         <Path
            d="M84 70C86 58 82 48 84 36"
            stroke="#C7E8FF"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.5}
         />
         <Path
            d="M100 64C102 52 98 42 100 30"
            stroke="#C7E8FF"
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.45}
         />
         <Path
            d="M116 66C118 54 114 44 116 32"
            stroke="#C7E8FF"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.5}
         />
         <Path
            d="M132 68C134 56 130 46 132 34"
            stroke="#C7E8FF"
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.4}
         />
         {/* Steam cloud puffs */}
         <Circle cx={88} cy={36} r={6} fill="#E8F6FF" opacity={0.4} />
         <Circle cx={120} cy={32} r={7} fill="#E8F6FF" opacity={0.35} />
         {/* Steamer body */}
         <Rect x={66} y={100} width={88} height={44} rx={16} fill="#4F6677" />
         {/* Steamer holes */}
         <Circle cx={90} cy={108} r={2} fill="#3A4D5E" />
         <Circle cx={110} cy={108} r={2} fill="#3A4D5E" />
         <Circle cx={130} cy={108} r={2} fill="#3A4D5E" />
         {/* Lid */}
         <Rect x={72} y={90} width={76} height={14} rx={7} fill="#6B8499" />
         <Circle cx={110} cy={86} r={4} fill="#7D96AD" />
         {/* Water surface */}
         <Ellipse cx={110} cy={90} rx={34} ry={7} fill="#C7E8FF" />
         {/* Bubbles escaping */}
         <Circle cx={92} cy={90} r={4} fill="white" opacity={0.75} />
         <Circle cx={110} cy={88} r={5} fill="white" opacity={0.75} />
         <Circle cx={128} cy={90} r={4} fill="white" opacity={0.75} />
         <Circle cx={100} cy={84} r={2.5} fill="white" opacity={0.5} />
         <Circle cx={120} cy={82} r={2} fill="white" opacity={0.45} />
      </Svg>
   );
}
