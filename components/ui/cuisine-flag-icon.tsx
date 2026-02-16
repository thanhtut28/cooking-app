import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from "react-native-svg";

import type { CountryCode } from "@/lib/utils/cuisine-country";

interface CuisineFlagIconProps {
   countryCode?: CountryCode | null;
   size?: number;
   rounded?: boolean;
}

function Star({
   cx,
   cy,
   outerRadius,
   innerRadius,
   fill,
   rotate = -90,
}: {
   cx: number;
   cy: number;
   outerRadius: number;
   innerRadius: number;
   fill: string;
   rotate?: number;
}) {
   const points: string[] = [];
   const step = Math.PI / 5;
   let angle = (rotate * Math.PI) / 180;

   for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      points.push(`${x},${y}`);
      angle += step;
   }

   return <Path d={`M ${points.join(" L ")} Z`} fill={fill} />;
}

export function GlobeFallbackIcon({ size = 20 }: { size?: number }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
         <Circle cx={10} cy={10} r={8.2} fill="#E8EEF6" stroke="#8A9AB0" strokeWidth={1.3} />
         <Path d="M2.6 10h14.8M10 2.4v15.2" stroke="#8A9AB0" strokeWidth={1.1} />
         <Path
            d="M4.2 6.4c1.8 1.1 9.8 1.1 11.6 0M4.2 13.6c1.8-1.1 9.8-1.1 11.6 0"
            stroke="#8A9AB0"
            strokeWidth={1.1}
         />
      </Svg>
   );
}

function FlagArtwork({ countryCode }: { countryCode: CountryCode }) {
   switch (countryCode) {
      case "IT":
         return (
            <>
               <Rect x={0} y={0} width={9.34} height={20} fill="#58CC02" />
               <Rect x={9.34} y={0} width={9.33} height={20} fill="#FFFFFF" />
               <Rect x={18.67} y={0} width={9.33} height={20} fill="#FF4B4B" />
            </>
         );
      case "FR":
         return (
            <>
               <Rect x={0} y={0} width={9.34} height={20} fill="#1CB0F6" />
               <Rect x={9.34} y={0} width={9.33} height={20} fill="#FFFFFF" />
               <Rect x={18.67} y={0} width={9.33} height={20} fill="#FF4B4B" />
            </>
         );
      case "JP":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FFFFFF" />
               <Circle cx={14} cy={10} r={5.1} fill="#FF4B4B" />
            </>
         );
      case "CN":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Star cx={6.2} cy={5.4} outerRadius={2.8} innerRadius={1.1} fill="#FFC800" />
               <Circle cx={11.4} cy={3.7} r={0.8} fill="#FFC800" />
               <Circle cx={12.9} cy={6.2} r={0.8} fill="#FFC800" />
               <Circle cx={12.4} cy={8.9} r={0.8} fill="#FFC800" />
               <Circle cx={10.4} cy={10.8} r={0.8} fill="#FFC800" />
            </>
         );
      case "TH":
         return (
            <>
               <Rect x={0} y={0} width={28} height={4} fill="#FF4B4B" />
               <Rect x={0} y={4} width={28} height={3} fill="#FFFFFF" />
               <Rect x={0} y={7} width={28} height={6} fill="#1CB0F6" />
               <Rect x={0} y={13} width={28} height={3} fill="#FFFFFF" />
               <Rect x={0} y={16} width={28} height={4} fill="#FF4B4B" />
            </>
         );
      case "IN":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF9600" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFFFFF" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#58CC02" />
               <Circle cx={14} cy={10} r={2} fill="none" stroke="#1CB0F6" strokeWidth={1} />
               <Circle cx={14} cy={10} r={0.4} fill="#1CB0F6" />
            </>
         );
      case "MX":
         return (
            <>
               <Rect x={0} y={0} width={9.34} height={20} fill="#58CC02" />
               <Rect x={9.34} y={0} width={9.33} height={20} fill="#FFFFFF" />
               <Rect x={18.67} y={0} width={9.33} height={20} fill="#FF4B4B" />
               <Circle cx={14} cy={10} r={1.1} fill="#FFC800" />
            </>
         );
      case "ES":
         return (
            <>
               <Rect x={0} y={0} width={28} height={5} fill="#FF4B4B" />
               <Rect x={0} y={5} width={28} height={10} fill="#FFC800" />
               <Rect x={0} y={15} width={28} height={5} fill="#FF4B4B" />
               <Rect x={6} y={8} width={2.2} height={4} rx={0.5} fill="#FF4B4B" />
            </>
         );
      case "GR":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#1CB0F6" />
               <Rect x={0} y={2.2} width={28} height={2} fill="#FFFFFF" />
               <Rect x={0} y={6.6} width={28} height={2} fill="#FFFFFF" />
               <Rect x={0} y={11} width={28} height={2} fill="#FFFFFF" />
               <Rect x={0} y={15.4} width={28} height={2} fill="#FFFFFF" />
               <Rect x={0} y={0} width={11} height={11} fill="#1CB0F6" />
               <Rect x={4.4} y={0} width={2.2} height={11} fill="#FFFFFF" />
               <Rect x={0} y={4.4} width={11} height={2.2} fill="#FFFFFF" />
            </>
         );
      case "KR":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FFFFFF" />
               <Path d="M14 6.3a3.7 3.7 0 1 1 0 7.4a3.7 3.7 0 0 0 0-7.4z" fill="#FF4B4B" />
               <Path d="M14 13.7a3.7 3.7 0 1 1 0-7.4a3.7 3.7 0 0 0 0 7.4z" fill="#1CB0F6" />
               <Rect x={4} y={4} width={4} height={1.1} fill="#111111" />
               <Rect x={20} y={14.9} width={4} height={1.1} fill="#111111" />
            </>
         );
      case "VN":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Star cx={14} cy={10} outerRadius={4.2} innerRadius={1.7} fill="#FFC800" />
            </>
         );
      case "TR":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Circle cx={11} cy={10} r={4.6} fill="#FFFFFF" />
               <Circle cx={12.4} cy={10} r={3.7} fill="#FF4B4B" />
               <Star cx={17.5} cy={10} outerRadius={2.2} innerRadius={0.9} fill="#FFFFFF" />
            </>
         );
      case "MA":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Star cx={14} cy={10} outerRadius={4} innerRadius={1.6} fill="none" />
               <Path
                  d="M14 6.2L15.2 9.2H18.4L15.8 11.1L16.8 14.2L14 12.3L11.2 14.2L12.2 11.1L9.6 9.2H12.8L14 6.2Z"
                  stroke="#58CC02"
                  strokeWidth={1}
                  fill="none"
               />
            </>
         );
      case "LB":
         return (
            <>
               <Rect x={0} y={0} width={28} height={4.6} fill="#FF4B4B" />
               <Rect x={0} y={4.6} width={28} height={10.8} fill="#FFFFFF" />
               <Rect x={0} y={15.4} width={28} height={4.6} fill="#FF4B4B" />
               <Path d="M14 6.4L11.2 12h5.6L14 6.4Z" fill="#58CC02" />
               <Rect x={13.3} y={12} width={1.4} height={2.3} fill="#58CC02" />
            </>
         );
      case "US": {
         const stripes = [];
         for (let index = 0; index < 13; index += 1) {
            stripes.push(
               <Rect
                  key={`stripe-${index}`}
                  x={0}
                  y={(20 / 13) * index}
                  width={28}
                  height={20 / 13}
                  fill={index % 2 === 0 ? "#FF4B4B" : "#FFFFFF"}
               />,
            );
         }

         return (
            <>
               {stripes}
               <Rect x={0} y={0} width={12.5} height={8} fill="#1CB0F6" />
               <Circle cx={3} cy={2.3} r={0.5} fill="#FFFFFF" />
               <Circle cx={6} cy={2.3} r={0.5} fill="#FFFFFF" />
               <Circle cx={9} cy={2.3} r={0.5} fill="#FFFFFF" />
               <Circle cx={4.5} cy={4.2} r={0.5} fill="#FFFFFF" />
               <Circle cx={7.5} cy={4.2} r={0.5} fill="#FFFFFF" />
               <Circle cx={3} cy={6.1} r={0.5} fill="#FFFFFF" />
               <Circle cx={6} cy={6.1} r={0.5} fill="#FFFFFF" />
               <Circle cx={9} cy={6.1} r={0.5} fill="#FFFFFF" />
            </>
         );
      }
      case "GB":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#1CB0F6" />
               <Path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" strokeWidth={5} />
               <Path d="M0 0L28 20M28 0L0 20" stroke="#FF4B4B" strokeWidth={2.4} />
               <Rect x={11} y={0} width={6} height={20} fill="#FFFFFF" />
               <Rect x={0} y={7} width={28} height={6} fill="#FFFFFF" />
               <Rect x={12} y={0} width={4} height={20} fill="#FF4B4B" />
               <Rect x={0} y={8} width={28} height={4} fill="#FF4B4B" />
            </>
         );
      case "DE":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#111111" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FF4B4B" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#FFC800" />
            </>
         );
      case "BR":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#58CC02" />
               <Path d="M14 2.8L24.4 10L14 17.2L3.6 10L14 2.8Z" fill="#FFC800" />
               <Circle cx={14} cy={10} r={4.2} fill="#1CB0F6" />
               <Path
                  d="M10.2 10.8c2.2-1.3 5.4-1.5 7.6-0.4"
                  stroke="#FFFFFF"
                  strokeWidth={0.8}
                  fill="none"
               />
               <Circle cx={14} cy={10} r={0.4} fill="#FFFFFF" />
            </>
         );
      case "PT":
         return (
            <>
               <Rect x={0} y={0} width={11} height={20} fill="#58CC02" />
               <Rect x={11} y={0} width={17} height={20} fill="#FF4B4B" />
               <Circle cx={11} cy={10} r={2.5} fill="#FFC800" />
               <Circle cx={11} cy={10} r={1.4} fill="#FFFFFF" stroke="#FF4B4B" strokeWidth={0.7} />
            </>
         );
      case "ID":
         return (
            <>
               <Rect x={0} y={0} width={28} height={10} fill="#FF4B4B" />
               <Rect x={0} y={10} width={28} height={10} fill="#FFFFFF" />
            </>
         );
      case "PH":
         return (
            <>
               <Rect x={0} y={0} width={28} height={10} fill="#1CB0F6" />
               <Rect x={0} y={10} width={28} height={10} fill="#FF4B4B" />
               <Path d="M0 0L11 10L0 20Z" fill="#FFFFFF" />
               <Circle cx={3.5} cy={10} r={1.5} fill="#FFC800" />
               <Star cx={1.9} cy={2.4} outerRadius={0.8} innerRadius={0.35} fill="#FFC800" />
               <Star cx={1.9} cy={17.6} outerRadius={0.8} innerRadius={0.35} fill="#FFC800" />
               <Star cx={7.1} cy={10} outerRadius={0.8} innerRadius={0.35} fill="#FFC800" />
            </>
         );
      case "PK":
         return (
            <>
               <Rect x={0} y={0} width={6} height={20} fill="#FFFFFF" />
               <Rect x={6} y={0} width={22} height={20} fill="#58CC02" />
               <Circle cx={16.4} cy={10.2} r={4.3} fill="#FFFFFF" />
               <Circle cx={17.7} cy={9.2} r={3.8} fill="#58CC02" />
               <Star cx={20.8} cy={7.1} outerRadius={1.3} innerRadius={0.55} fill="#FFFFFF" />
            </>
         );
      case "NG":
         return (
            <>
               <Rect x={0} y={0} width={9.34} height={20} fill="#58CC02" />
               <Rect x={9.34} y={0} width={9.33} height={20} fill="#FFFFFF" />
               <Rect x={18.67} y={0} width={9.33} height={20} fill="#58CC02" />
            </>
         );
      case "ET":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#58CC02" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFC800" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#FF4B4B" />
               <Circle cx={14} cy={10} r={3.8} fill="#1CB0F6" />
               <Star cx={14} cy={10} outerRadius={2.4} innerRadius={1} fill="#FFC800" />
            </>
         );
      case "PL":
         return (
            <>
               <Rect x={0} y={0} width={28} height={10} fill="#FFFFFF" />
               <Rect x={0} y={10} width={28} height={10} fill="#FF4B4B" />
            </>
         );
      case "NL":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF4B4B" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFFFFF" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#1CB0F6" />
            </>
         );
      case "BE":
         return (
            <>
               <Rect x={0} y={0} width={9.34} height={20} fill="#111111" />
               <Rect x={9.34} y={0} width={9.33} height={20} fill="#FFC800" />
               <Rect x={18.67} y={0} width={9.33} height={20} fill="#FF4B4B" />
            </>
         );
      case "IE":
         return (
            <>
               <Rect x={0} y={0} width={9.34} height={20} fill="#58CC02" />
               <Rect x={9.34} y={0} width={9.33} height={20} fill="#FFFFFF" />
               <Rect x={18.67} y={0} width={9.33} height={20} fill="#FF9600" />
            </>
         );
      case "AT":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF4B4B" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFFFFF" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#FF4B4B" />
            </>
         );
      case "CH":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Rect x={11.3} y={4.6} width={5.4} height={10.8} fill="#FFFFFF" />
               <Rect x={8.6} y={7.3} width={10.8} height={5.4} fill="#FFFFFF" />
            </>
         );
      case "DK":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Rect x={9} y={0} width={2.8} height={20} fill="#FFFFFF" />
               <Rect x={0} y={8.6} width={28} height={2.8} fill="#FFFFFF" />
            </>
         );
      case "FI":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FFFFFF" />
               <Rect x={8.2} y={0} width={3.6} height={20} fill="#1CB0F6" />
               <Rect x={0} y={8.2} width={28} height={3.6} fill="#1CB0F6" />
            </>
         );
      case "SE":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#1CB0F6" />
               <Rect x={8.2} y={0} width={3.6} height={20} fill="#FFC800" />
               <Rect x={0} y={8.2} width={28} height={3.6} fill="#FFC800" />
            </>
         );
      case "NO":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Rect x={7.4} y={0} width={5.2} height={20} fill="#FFFFFF" />
               <Rect x={0} y={7.4} width={28} height={5.2} fill="#FFFFFF" />
               <Rect x={8.4} y={0} width={3.2} height={20} fill="#1CB0F6" />
               <Rect x={0} y={8.4} width={28} height={3.2} fill="#1CB0F6" />
            </>
         );
      case "UA":
         return (
            <>
               <Rect x={0} y={0} width={28} height={10} fill="#1CB0F6" />
               <Rect x={0} y={10} width={28} height={10} fill="#FFC800" />
            </>
         );
      case "RO":
         return (
            <>
               <Rect x={0} y={0} width={9.34} height={20} fill="#1CB0F6" />
               <Rect x={9.34} y={0} width={9.33} height={20} fill="#FFC800" />
               <Rect x={18.67} y={0} width={9.33} height={20} fill="#FF4B4B" />
            </>
         );
      case "HU":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF4B4B" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFFFFF" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#58CC02" />
            </>
         );
      case "CZ":
         return (
            <>
               <Rect x={0} y={0} width={28} height={10} fill="#FFFFFF" />
               <Rect x={0} y={10} width={28} height={10} fill="#FF4B4B" />
               <Path d="M0 0L11 10L0 20Z" fill="#1CB0F6" />
            </>
         );
      case "AR":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#1CB0F6" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFFFFF" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#1CB0F6" />
               <Circle cx={14} cy={10} r={1.5} fill="#FFC800" />
            </>
         );
      case "PE":
         return (
            <>
               <Rect x={0} y={0} width={9.34} height={20} fill="#FF4B4B" />
               <Rect x={9.34} y={0} width={9.33} height={20} fill="#FFFFFF" />
               <Rect x={18.67} y={0} width={9.33} height={20} fill="#FF4B4B" />
            </>
         );
      case "CU":
         return (
            <>
               <Rect x={0} y={0} width={28} height={4} fill="#1CB0F6" />
               <Rect x={0} y={4} width={28} height={4} fill="#FFFFFF" />
               <Rect x={0} y={8} width={28} height={4} fill="#1CB0F6" />
               <Rect x={0} y={12} width={28} height={4} fill="#FFFFFF" />
               <Rect x={0} y={16} width={28} height={4} fill="#1CB0F6" />
               <Path d="M0 0L12 10L0 20Z" fill="#FF4B4B" />
               <Star cx={4.4} cy={10} outerRadius={1.5} innerRadius={0.6} fill="#FFFFFF" />
            </>
         );
      case "MY": {
         const stripes = [];
         for (let index = 0; index < 14; index += 1) {
            stripes.push(
               <Rect
                  key={`my-stripe-${index}`}
                  x={0}
                  y={(20 / 14) * index}
                  width={28}
                  height={20 / 14}
                  fill={index % 2 === 0 ? "#FF4B4B" : "#FFFFFF"}
               />,
            );
         }

         return (
            <>
               {stripes}
               <Rect x={0} y={0} width={14} height={11} fill="#1CB0F6" />
               <Circle cx={6.2} cy={5.5} r={3} fill="#FFC800" />
               <Circle cx={7.2} cy={5.5} r={2.5} fill="#1CB0F6" />
               <Star cx={10.3} cy={5.5} outerRadius={1.8} innerRadius={0.75} fill="#FFC800" />
            </>
         );
      }
      case "SG":
         return (
            <>
               <Rect x={0} y={0} width={28} height={10} fill="#FF4B4B" />
               <Rect x={0} y={10} width={28} height={10} fill="#FFFFFF" />
               <Circle cx={6.4} cy={5.2} r={2.8} fill="#FFFFFF" />
               <Circle cx={7.2} cy={5.2} r={2.4} fill="#FF4B4B" />
               <Circle cx={10.3} cy={3.4} r={0.5} fill="#FFFFFF" />
               <Circle cx={11.3} cy={4.5} r={0.5} fill="#FFFFFF" />
               <Circle cx={11.4} cy={5.9} r={0.5} fill="#FFFFFF" />
               <Circle cx={10.4} cy={6.9} r={0.5} fill="#FFFFFF" />
               <Circle cx={9.1} cy={5.1} r={0.5} fill="#FFFFFF" />
            </>
         );
      case "TW":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Rect x={0} y={0} width={12} height={10} fill="#1CB0F6" />
               <Circle cx={6} cy={5} r={2.5} fill="#FFFFFF" />
               <Circle cx={6} cy={5} r={1.2} fill="#1CB0F6" />
            </>
         );
      case "BD":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#58CC02" />
               <Circle cx={12.4} cy={10} r={4.5} fill="#FF4B4B" />
            </>
         );
      case "MM":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FFC800" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#58CC02" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#FF4B4B" />
               <Star cx={14} cy={10} outerRadius={4.2} innerRadius={1.8} fill="#FFFFFF" />
            </>
         );
      case "KH":
         return (
            <>
               <Rect x={0} y={0} width={28} height={4.4} fill="#1CB0F6" />
               <Rect x={0} y={4.4} width={28} height={11.2} fill="#FF4B4B" />
               <Rect x={0} y={15.6} width={28} height={4.4} fill="#1CB0F6" />
               <Rect x={11.4} y={7.2} width={5.2} height={5.2} fill="#FFFFFF" />
               <Rect x={10.1} y={8.6} width={7.8} height={1.4} fill="#FFFFFF" />
            </>
         );
      case "LA":
         return (
            <>
               <Rect x={0} y={0} width={28} height={5} fill="#FF4B4B" />
               <Rect x={0} y={5} width={28} height={10} fill="#1CB0F6" />
               <Rect x={0} y={15} width={28} height={5} fill="#FF4B4B" />
               <Circle cx={14} cy={10} r={3.2} fill="#FFFFFF" />
            </>
         );
      case "EG":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF4B4B" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFFFFF" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#111111" />
               <Circle cx={14} cy={10} r={1.5} fill="#FFC800" />
            </>
         );
      case "DZ":
         return (
            <>
               <Rect x={0} y={0} width={14} height={20} fill="#58CC02" />
               <Rect x={14} y={0} width={14} height={20} fill="#FFFFFF" />
               <Circle cx={14.2} cy={10} r={3.9} fill="#FF4B4B" />
               <Circle cx={15.2} cy={10} r={3.4} fill="#FFFFFF" />
               <Star cx={16.8} cy={10} outerRadius={1.4} innerRadius={0.58} fill="#FF4B4B" />
            </>
         );
      case "TN":
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#FF4B4B" />
               <Circle cx={14} cy={10} r={4.2} fill="#FFFFFF" />
               <Circle cx={14.7} cy={10} r={2.3} fill="#FF4B4B" />
               <Circle cx={15.3} cy={10} r={1.9} fill="#FFFFFF" />
               <Star cx={17.2} cy={10} outerRadius={1.2} innerRadius={0.5} fill="#FF4B4B" />
            </>
         );
      case "KE":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.1} fill="#111111" />
               <Rect x={0} y={6.1} width={28} height={1} fill="#FFFFFF" />
               <Rect x={0} y={7.1} width={28} height={5.8} fill="#FF4B4B" />
               <Rect x={0} y={12.9} width={28} height={1} fill="#FFFFFF" />
               <Rect x={0} y={13.9} width={28} height={6.1} fill="#58CC02" />
               <Path
                  d="M14 4.8c2.1 0 3.6 2.6 3.6 5.2s-1.5 5.2-3.6 5.2s-3.6-2.6-3.6-5.2s1.5-5.2 3.6-5.2z"
                  fill="#FFFFFF"
               />
               <Path
                  d="M14 5.6c1.5 0 2.6 2.2 2.6 4.4s-1.1 4.4-2.6 4.4s-2.6-2.2-2.6-4.4s1.1-4.4 2.6-4.4z"
                  fill="#FF4B4B"
               />
               <Rect x={13.5} y={4.6} width={1} height={10.8} fill="#111111" />
            </>
         );
      case "GH":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF4B4B" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFC800" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#58CC02" />
               <Star cx={14} cy={10} outerRadius={2.1} innerRadius={0.86} fill="#111111" />
            </>
         );
      case "CL":
         return (
            <>
               <Rect x={0} y={0} width={28} height={10} fill="#FFFFFF" />
               <Rect x={0} y={10} width={28} height={10} fill="#FF4B4B" />
               <Rect x={0} y={0} width={10} height={10} fill="#1CB0F6" />
               <Star cx={5} cy={5} outerRadius={2} innerRadius={0.8} fill="#FFFFFF" />
            </>
         );
      case "CO":
         return (
            <>
               <Rect x={0} y={0} width={28} height={10} fill="#FFC800" />
               <Rect x={0} y={10} width={28} height={5} fill="#1CB0F6" />
               <Rect x={0} y={15} width={28} height={5} fill="#FF4B4B" />
            </>
         );
      case "VE":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FFC800" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#1CB0F6" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#FF4B4B" />
               <Circle cx={9.4} cy={10} r={0.35} fill="#FFFFFF" />
               <Circle cx={11.1} cy={9.2} r={0.35} fill="#FFFFFF" />
               <Circle cx={13} cy={8.8} r={0.35} fill="#FFFFFF" />
               <Circle cx={15} cy={8.8} r={0.35} fill="#FFFFFF" />
               <Circle cx={16.9} cy={9.2} r={0.35} fill="#FFFFFF" />
               <Circle cx={18.6} cy={10} r={0.35} fill="#FFFFFF" />
            </>
         );
      case "BO":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF4B4B" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFC800" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#58CC02" />
            </>
         );
      case "CR":
         return (
            <>
               <Rect x={0} y={0} width={28} height={3} fill="#1CB0F6" />
               <Rect x={0} y={3} width={28} height={3} fill="#FFFFFF" />
               <Rect x={0} y={6} width={28} height={8} fill="#FF4B4B" />
               <Rect x={0} y={14} width={28} height={3} fill="#FFFFFF" />
               <Rect x={0} y={17} width={28} height={3} fill="#1CB0F6" />
            </>
         );
      case "HR":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF4B4B" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#FFFFFF" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#1CB0F6" />
               <Rect x={12.2} y={7.4} width={3.6} height={5.2} fill="#FFFFFF" />
               <Rect x={12.2} y={7.4} width={1.8} height={2.6} fill="#FF4B4B" />
               <Rect x={14} y={10} width={1.8} height={2.6} fill="#FF4B4B" />
            </>
         );
      case "RS":
         return (
            <>
               <Rect x={0} y={0} width={28} height={6.67} fill="#FF4B4B" />
               <Rect x={0} y={6.67} width={28} height={6.66} fill="#1CB0F6" />
               <Rect x={0} y={13.33} width={28} height={6.67} fill="#FFFFFF" />
               <Circle cx={8.2} cy={10} r={1.2} fill="#FFC800" />
            </>
         );
      case "AE":
         return (
            <>
               <Rect x={0} y={0} width={7} height={20} fill="#FF4B4B" />
               <Rect x={7} y={0} width={21} height={6.67} fill="#58CC02" />
               <Rect x={7} y={6.67} width={21} height={6.66} fill="#FFFFFF" />
               <Rect x={7} y={13.33} width={21} height={6.67} fill="#111111" />
            </>
         );
      default:
         return (
            <>
               <Rect x={0} y={0} width={28} height={20} fill="#E8EEF6" />
               <Path d="M0 10h28M14 0v20" stroke="#8A9AB0" strokeWidth={1.1} />
               <Path
                  d="M2.8 6.2c3.2 1.4 19.2 1.4 22.4 0M2.8 13.8c3.2-1.4 19.2-1.4 22.4 0"
                  stroke="#8A9AB0"
                  strokeWidth={1.1}
               />
            </>
         );
   }
}

export function CuisineFlagIcon({ countryCode, size = 20, rounded = true }: CuisineFlagIconProps) {
   if (!countryCode) {
      return <GlobeFallbackIcon size={size} />;
   }

   const radius = rounded ? 6 : 0;
   const ledgeHeight = 2; // Offset for 3D depth

   return (
      <Svg
         width={size}
         height={Math.round(size * (22 / 28))}
         viewBox="0 0 28 22"
         fill="none"
         style={{ overflow: "visible" }}
      >
         <Defs>
            <ClipPath id={`flagClip-${countryCode}`}>
               <Rect x={0} y={0} width={28} height={20} rx={radius} />
            </ClipPath>
         </Defs>

         {/* 3D Ledge (Deep base) */}
         <Rect x={0} y={ledgeHeight} width={28} height={20} rx={radius} fill="#BDC9D9" />

         {/* Main Flag Body with Clipping */}
         <G clipPath={`url(#flagClip-${countryCode})`}>
            <Rect x={0} y={0} width={28} height={20} fill="#FFFFFF" />
            <FlagArtwork countryCode={countryCode} />

            {/* Glossy Overlay inside clipping */}
            <G opacity={0.25}>
               <Path d="M0 0 Q 14 12 28 0 Z" fill="white" />
               <Rect x={0} y={0} width={28} height={2} fill="white" />
            </G>

            {/* Specular Sparkles */}
            <Circle cx={23} cy={5} r={1.5} fill="white" opacity={0.6} />
            <Circle cx={21} cy={7} r={0.8} fill="white" opacity={0.3} />
         </G>

         {/* Premium Inset Border */}
         <Rect
            x={0.5}
            y={0.5}
            width={27}
            height={19}
            rx={radius - 0.5}
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth={1}
         />

         {/* Outer Definition Stroke */}
         <Rect
            x={0.5}
            y={0.5}
            width={27}
            height={19}
            rx={radius - 0.5}
            fill="none"
            stroke="rgba(0,0,0,0.12)"
            strokeWidth={1}
         />
      </Svg>
   );
}
