import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";
import type { HandcraftedIngredientIconKey } from "@/lib/utils/ingredient-icon-keys";

export interface IngredientSvgIconProps {
  size: number;
}

type IconRenderer = (props: IngredientSvgIconProps) => React.JSX.Element;

function TomatoIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={16} cy={18} r={11} fill={colors.redDark} opacity={0.3} />
      <Circle cx={16} cy={16} r={11} fill="#FF5D4D" />
      <Path d="M16 4L18 8H14L16 4Z" fill={colors.greenDark} />
      <Path d="M9 10L16 8L23 10L16 12L9 10Z" fill={colors.green} />
      <Circle cx={12} cy={12} r={2.5} fill="white" opacity={0.3} />
    </Svg>
  );
}

function OnionIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 4C16 4 7 11 7 19C7 25.5 11.5 29 16 29C20.5 29 25 25.5 25 19C25 11 16 4 16 4Z" fill="#D28AF5" />
      <Path d="M16 6C16 6 10 12 10 18.5C10 23 12.8 26 16 26C19.2 26 22 23 22 18.5C22 12 16 6 16 6Z" fill="#E5B5FF" />
      <Path d="M16 3L18 7H14L16 3Z" fill={colors.greenDark} />
      <Path d="M11 18C12 19.5 13.5 21 16 22.5C18.5 21 20 19.5 21 18" stroke="#C170EA" strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

function GarlicIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={12.5} cy={18} rx={6.5} ry={8.5} fill="#F7E5C8" />
      <Ellipse cx={19.5} cy={18} rx={6.5} ry={8.5} fill="#F2D8B2" />
      <Path d="M16 4C19 5.5 20.5 7.5 20.5 10H11.5C11.5 7.5 13 5.5 16 4Z" fill={colors.greenDark} />
      <Path d="M16 11V25" stroke="#D8C19E" strokeWidth={1.5} />
      <Circle cx={11} cy={14} r={1.2} fill="white" opacity={0.25} />
    </Svg>
  );
}

function PotatoIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={16} cy={17} rx={11} ry={9} fill="#A96B3B" />
      <Ellipse cx={16} cy={15} rx={11} ry={9} fill="#C8854C" />
      <Circle cx={11} cy={14} r={1.2} fill="#8D562D" />
      <Circle cx={20} cy={18} r={1.3} fill="#8D562D" />
      <Circle cx={15} cy={20} r={1.1} fill="#8D562D" />
      <Path d="M9 10C11 8.5 13.5 8 16 8.2" stroke="white" strokeWidth={1.5} opacity={0.2} strokeLinecap="round" />
    </Svg>
  );
}

function CarrotIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 7L26 18L10 27L8 7Z" fill={colors.coralDark} opacity={0.35} />
      <Path d="M7 6L25 17L9 26L7 6Z" fill={colors.primary} />
      <Path d="M7 6L14 3L12 10L7 6Z" fill={colors.greenDark} />
      <Path d="M10 4L17 2L14 11L10 4Z" fill={colors.green} />
      <Path d="M11 12L18 16M10 16L16 19M9 20L14 23" stroke="#FFB694" strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

function BroccoliIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={13} y={15} width={6} height={12} rx={3} fill="#4E9E1E" />
      <Circle cx={12} cy={14} r={6} fill="#58CC02" />
      <Circle cx={18} cy={12.5} r={6} fill="#4FBC00" />
      <Circle cx={22} cy={15} r={5} fill="#47AD00" />
      <Circle cx={9} cy={17} r={4} fill="#4EB300" />
      <Circle cx={14} cy={11} r={1.5} fill="white" opacity={0.2} />
    </Svg>
  );
}

function MushroomIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6 17C6 10.5 10.8 6 16 6C21.2 6 26 10.5 26 17H6Z" fill="#E85B4B" />
      <Path d="M9 17C9 11.8 12.7 8.5 16 8.5C19.3 8.5 23 11.8 23 17H9Z" fill="#FF7A66" />
      <Rect x={12} y={17} width={8} height={10} rx={4} fill="#F2DFC5" />
      <Circle cx={12} cy={14} r={1.8} fill="white" opacity={0.45} />
      <Circle cx={19} cy={13} r={1.5} fill="white" opacity={0.45} />
      <Circle cx={16} cy={11} r={1.3} fill="white" opacity={0.35} />
    </Svg>
  );
}

function GingerIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M9 17.5C9 14.6 11.1 12.5 13.6 12.5C14.9 12.5 16.1 13.2 16.8 14.2C17.5 13.2 18.8 12.5 20.1 12.5C22.8 12.5 25 14.7 25 17.5C25 20.4 22.8 22.5 20.1 22.5C19.2 22.5 18.3 22.2 17.6 21.7V25.2H14.2V21.8C13.5 22.3 12.6 22.5 11.7 22.5C10 22.5 8.6 21.7 7.7 20.4C6.8 19 7.1 17.2 8.4 16.3C8.6 16.2 8.8 16.1 9 16.1V17.5Z"
        fill="#D6A36A"
      />
      <Path
        d="M10.5 17.5C10.5 15.4 12 14 13.8 14C15.2 14 16.2 14.8 16.7 16.1H16.9C17.5 14.8 18.6 14 20 14C21.9 14 23.5 15.5 23.5 17.5C23.5 19.5 21.9 21 20 21C18.8 21 17.8 20.5 17.1 19.6V23.5H14.8V19.5C14.1 20.4 13.1 21 11.9 21C10.1 21 8.6 19.5 8.6 17.7C8.6 16.4 9.4 15.4 10.5 15V17.5Z"
        fill="#E4B37E"
      />
      <Path d="M12 15.2C12.9 14.9 13.8 15.1 14.5 15.6" stroke="#C58E55" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M18.3 15.6C19 15.1 19.9 14.9 20.8 15.2" stroke="#C58E55" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function EggplantIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M8 19.5C8 14.2 12.2 10 17.3 10C22.6 10 26 13.8 26 18.8C26 23.6 22.2 27 17.1 27C11.8 27 8 23.9 8 19.5Z"
        fill="#6A49B4"
      />
      <Path
        d="M10.2 19.3C10.2 15.2 13.3 12 17.5 12C21.8 12 23.8 14.9 23.8 18.5C23.8 22.1 21.1 24.8 17.1 24.8C13 24.8 10.2 22.5 10.2 19.3Z"
        fill="#8A67D1"
      />
      <Path d="M15.7 10C15.7 7.9 17.3 6.2 19.3 6.2C20.4 6.2 21.5 6.7 22.2 7.6L20.7 9.2C20.4 8.8 20 8.6 19.4 8.6C18.6 8.6 17.9 9.3 17.9 10H15.7Z" fill={colors.greenDark} />
      <Path d="M14.5 10.7C15.6 10.2 16.9 10 18.6 10.2" stroke="#B19BE3" strokeWidth={1.4} strokeLinecap="round" />
      <Circle cx={13.5} cy={14.5} r={1.2} fill="white" opacity={0.25} />
    </Svg>
  );
}

function ChiliIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M8 20.5C8 15.6 12 12 17.2 12C21.4 12 24.3 14.1 24.3 17.5C24.3 21.8 20.3 24.8 14.5 24.8C10.8 24.8 8 23.2 8 20.5Z"
        fill="#CC2D2D"
      />
      <Path
        d="M9.8 20.2C9.8 16.9 12.6 14.6 17 14.6C20.2 14.6 22.2 16.1 22.2 18.4C22.2 21.3 19.3 23.1 14.8 23.1C11.8 23.1 9.8 22 9.8 20.2Z"
        fill="#F04646"
      />
      <Path d="M17.6 12C17.6 10.1 18.9 8.4 20.8 8L21.4 10.1C20.4 10.4 19.9 11.1 19.9 12H17.6Z" fill={colors.greenDark} />
      <Path d="M11.5 20.8C13.6 19.3 16 18.5 18.8 18.5" stroke="#FF9A9A" strokeWidth={1.4} opacity={0.7} strokeLinecap="round" />
      <Circle cx={12.3} cy={16.8} r={1.1} fill="white" opacity={0.25} />
    </Svg>
  );
}

function RadishIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 18.8C9 14.4 12.2 11.3 16 11.3C19.8 11.3 23 14.4 23 18.8C23 22.6 20.2 25.3 16 25.3C11.8 25.3 9 22.6 9 18.8Z" fill="#F25E73" />
      <Path d="M10.8 18.8C10.8 15.6 13 13.4 16 13.4C19 13.4 21.2 15.6 21.2 18.8C21.2 21.4 19.3 23.2 16 23.2C12.7 23.2 10.8 21.4 10.8 18.8Z" fill="#FF7F92" />
      <Path d="M12.8 11.8L10.5 9.3M16 11.2V8.5M19.2 11.8L21.5 9.3" stroke={colors.greenDark} strokeWidth={1.5} strokeLinecap="round" />
      <Path d="M16 25.3V27.3" stroke="#C24658" strokeWidth={1.4} strokeLinecap="round" />
      <Circle cx={12.8} cy={15.2} r={1} fill="white" opacity={0.25} />
    </Svg>
  );
}

function BeetIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 18C9 13.2 12.2 10 16 10C19.8 10 23 13.2 23 18C23 22.6 20.3 25.8 16 25.8C11.7 25.8 9 22.6 9 18Z" fill="#963058" />
      <Path d="M10.8 18C10.8 14.5 13 12.2 16 12.2C19 12.2 21.2 14.5 21.2 18C21.2 21.2 19.2 23.5 16 23.5C12.8 23.5 10.8 21.2 10.8 18Z" fill="#B33E69" />
      <Path d="M12.4 10.7L10 8.2M15.8 10.2V7.8M19.4 10.7L22 8.2" stroke={colors.greenDark} strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M16 13.2V22.5" stroke="#C96C8E" strokeWidth={1.2} opacity={0.6} />
      <Circle cx={12.7} cy={14.3} r={1} fill="white" opacity={0.2} />
    </Svg>
  );
}

function ArtichokeIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 26C11.1 26 8 22.5 8 18.2C8 14.7 10 11.8 13.1 10.1C14 9.5 15 9.2 16 9.2C17 9.2 18 9.5 18.9 10.1C22 11.8 24 14.7 24 18.2C24 22.5 20.9 26 16 26Z" fill="#5EAE3A" />
      <Path d="M16 23.8C12.5 23.8 10.2 21.3 10.2 18.2C10.2 15.6 11.8 13.6 14.1 12.3C14.7 11.9 15.3 11.7 16 11.7C16.7 11.7 17.3 11.9 17.9 12.3C20.2 13.6 21.8 15.6 21.8 18.2C21.8 21.3 19.5 23.8 16 23.8Z" fill="#78C74F" />
      <Path d="M16 11V6.8" stroke={colors.greenDark} strokeWidth={1.5} strokeLinecap="round" />
      <Path d="M12.8 13.4L16 16.7L19.2 13.4M11.6 17L16 21.4L20.4 17" stroke="#4C8F2F" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={13.4} cy={12.9} r={0.8} fill="#9BDA79" opacity={0.7} />
    </Svg>
  );
}

function CucumberIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={16} cy={16} rx={7.5} ry={11} fill="#5DAE2E" />
      <Ellipse cx={16} cy={16} rx={6} ry={9.5} fill="#7CD34B" />
      <Ellipse cx={16} cy={16} rx={4.2} ry={7} fill="#A7E27A" />
      <Circle cx={14.3} cy={12.2} r={0.9} fill="#E8F8D6" />
      <Circle cx={17.7} cy={12.2} r={0.9} fill="#E8F8D6" />
      <Circle cx={14.3} cy={16} r={0.9} fill="#E8F8D6" />
      <Circle cx={17.7} cy={16} r={0.9} fill="#E8F8D6" />
      <Circle cx={14.3} cy={19.8} r={0.9} fill="#E8F8D6" />
      <Circle cx={17.7} cy={19.8} r={0.9} fill="#E8F8D6" />
    </Svg>
  );
}

function CauliflowerIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={13} y={16} width={6} height={10} rx={3} fill={colors.greenDark} />
      <Circle cx={12} cy={15} r={5} fill="#ECE7DB" />
      <Circle cx={18} cy={13.8} r={5.2} fill="#F4EFE5" />
      <Circle cx={22} cy={16} r={4.2} fill="#EAE4D8" />
      <Circle cx={9} cy={17.5} r={3.5} fill="#EFEADF" />
      <Circle cx={16} cy={11.8} r={3.8} fill="#F8F5ED" />
      <Path d="M12.8 20C13.8 19.2 14.8 19.1 16 19.8" stroke="#D4CDC0" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function ZucchiniIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 18C8 14.2 10.8 11.2 14.5 11.2H19C22.5 11.2 25 13.8 25 17.4C25 21.2 22.1 23.8 18.3 23.8H13.8C10.6 23.8 8 21.3 8 18Z" fill="#3E8D2E" />
      <Path d="M9.8 18C9.8 15.4 11.6 13.3 14 13.3H18.6C21.2 13.3 23 15.2 23 17.8C23 20.4 21.1 22 18.5 22H14C11.5 22 9.8 20.4 9.8 18Z" fill="#57B53B" />
      <Path d="M11.5 13.7C12.9 12.5 14.8 12 17.5 12" stroke="#8AD86A" strokeWidth={1.2} opacity={0.7} strokeLinecap="round" />
      <Path d="M13 14.2V21.6M16 13.7V21.8M19 14V21.4" stroke="#2F6F24" strokeWidth={1.1} opacity={0.55} />
      <Circle cx={11.7} cy={15.3} r={0.9} fill="white" opacity={0.2} />
    </Svg>
  );
}

function AsparagusIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M10 25C10.1 19.8 11.3 14.9 13.6 9.8" stroke="#4E9E2A" strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M16 25C16.1 19.6 17.5 14.6 20.2 9.2" stroke="#5EBB31" strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M22 25C22.1 20.3 23.1 16 24.8 11.8" stroke="#4A9828" strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M12.6 10.8L13.8 8.4L15 10.6M18.8 10.4L20.2 7.9L21.5 10.3M23.5 12.8L24.8 10.5L26 12.6" stroke={colors.greenDark} strokeWidth={1.4} strokeLinecap="round" />
      <Circle cx={14.3} cy={13.2} r={0.8} fill="#9BE373" opacity={0.65} />
    </Svg>
  );
}

function CeleryIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9.5 24C9.5 18.9 10.7 14.3 12.2 10.4C12.8 8.7 14.4 7.7 16.1 7.7C18 7.7 19.7 9.1 20.2 11C21 14.4 21.8 18.6 21.8 24H9.5Z" fill="#A8D98A" />
      <Path d="M11.4 24C11.4 19.4 12.5 15.3 13.8 11.8C14.2 10.8 15.1 10.2 16.1 10.2C17.1 10.2 18 10.8 18.4 11.8C19.7 15.4 20 19.3 20 24H11.4Z" fill="#C7E8B1" />
      <Path d="M14.2 11.2L12.8 8.5M16.3 10.7L16 7.8M18.2 11.1L19.5 8.5" stroke={colors.greenDark} strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M13.2 14V24M16 13.2V24M18.7 14.2V24" stroke="#8DC472" strokeWidth={1.1} opacity={0.7} />
      <Circle cx={13.1} cy={12.6} r={0.8} fill="white" opacity={0.22} />
    </Svg>
  );
}

function PepperIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 8C10.8 8 7 12.3 7 18C7 23.2 10.4 27 16 27C21.6 27 25 23.2 25 18C25 12.3 21.2 8 16 8Z" fill="#F44336" />
      <Path d="M16 10C12 10 9.5 13 9.5 18C9.5 22.3 12 25 16 25C20 25 22.5 22.3 22.5 18C22.5 13 20 10 16 10Z" fill="#FF695A" />
      <Path d="M16 6C17.8 6 19 4.8 19 3H16C14.5 3 13 4.2 13 6H16Z" fill={colors.greenDark} />
      <Path d="M13.5 14C14.5 13 17.5 13 18.5 14M13.5 20C14.5 21 17.5 21 18.5 20" stroke="#E53935" strokeWidth={1.5} strokeLinecap="round" />
      <Circle cx={12.5} cy={12} r={1.6} fill="white" opacity={0.25} />
    </Svg>
  );
}

function CornIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={16} cy={16} rx={7.5} ry={11} fill="#E6A700" />
      <Ellipse cx={16} cy={16} rx={6} ry={9.5} fill={colors.gold} />
      <Path d="M12 9L9 6L8 12L12 13V9Z" fill={colors.greenDark} />
      <Path d="M20 9L23 6L24 12L20 13V9Z" fill={colors.green} />
      <Circle cx={14} cy={12} r={1} fill="#FFE88E" />
      <Circle cx={18} cy={12} r={1} fill="#FFE88E" />
      <Circle cx={14} cy={16} r={1} fill="#FFE88E" />
      <Circle cx={18} cy={16} r={1} fill="#FFE88E" />
      <Circle cx={14} cy={20} r={1} fill="#FFE88E" />
      <Circle cx={18} cy={20} r={1} fill="#FFE88E" />
    </Svg>
  );
}

function AvocadoIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M16 4C10 4 7 10 7 16C7 23 11 28 16 28C21 28 25 23 25 16C25 10 22 4 16 4Z"
        fill={colors.greenDark}
      />
      <Path
        d="M16 7C11.8 7 10 11.2 10 16C10 20.9 12.5 25 16 25C19.5 25 22 20.9 22 16C22 11.2 20.2 7 16 7Z"
        fill="#A8E874"
      />
      <Circle cx={16} cy={18} r={4.2} fill="#B6743A" />
      <Circle cx={14.5} cy={16.5} r={1.2} fill="#D89A5A" opacity={0.7} />
    </Svg>
  );
}

function CoconutIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 19C8 13.8 11.8 10 16.5 10C21.2 10 25 13.8 25 19C25 23.8 21.5 27 16.5 27C11.5 27 8 23.8 8 19Z" fill="#8E5A38" />
      <Path d="M10 19C10 15.2 12.7 12.4 16.3 12.4C19.9 12.4 22.8 15.2 22.8 19C22.8 22.3 20.3 24.6 16.3 24.6C12.4 24.6 10 22.3 10 19Z" fill="#A46B43" />
      <Path d="M12.2 19C12.2 16.6 14 14.8 16.2 14.8C18.5 14.8 20.2 16.6 20.2 19C20.2 21 18.7 22.5 16.2 22.5C13.7 22.5 12.2 21 12.2 19Z" fill="#F8F5ED" />
      <Circle cx={15} cy={9} r={1.2} fill={colors.greenDark} />
      <Circle cx={17} cy={7.7} r={1.2} fill={colors.green} />
      <Path d="M13.8 16.7L16.2 19.1L18.5 16.8" stroke="#E5DECF" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function PumpkinIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M7 19C7 13.2 11 9 16 9C21 9 25 13.2 25 19C25 24.2 21.2 27 16 27C10.8 27 7 24.2 7 19Z" fill="#D96D23" />
      <Path d="M9 19C9 14.5 12.1 11.4 16 11.4C19.9 11.4 23 14.5 23 19C23 22.8 20.2 25.1 16 25.1C11.8 25.1 9 22.8 9 19Z" fill="#F48A31" />
      <Path d="M12.2 11.2C12.2 14.6 13.6 16.8 16 16.8C18.4 16.8 19.8 14.6 19.8 11.2" stroke="#F8B877" strokeWidth={1.4} opacity={0.7} />
      <Path d="M16 10V6.7C16 5.6 16.8 4.7 17.9 4.7C18.6 4.7 19.2 5.1 19.6 5.7L18 6.8C17.9 6.5 17.6 6.3 17.3 6.3C16.9 6.3 16.6 6.6 16.6 7V10H16Z" fill={colors.greenDark} />
      <Circle cx={12.3} cy={14.6} r={1.2} fill="white" opacity={0.22} />
    </Svg>
  );
}

function OliveIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={13} cy={17} rx={5.8} ry={7.8} transform="rotate(-18 13 17)" fill="#4E9E1E" />
      <Ellipse cx={18.8} cy={15.7} rx={5.5} ry={7.2} transform="rotate(18 18.8 15.7)" fill="#69C933" />
      <Ellipse cx={18.8} cy={15.7} rx={1.6} ry={2.1} transform="rotate(18 18.8 15.7)" fill="#9FDD69" />
      <Path d="M12.5 10.2C14.2 8.7 16.2 8.2 18.8 8.5" stroke={colors.greenDark} strokeWidth={1.5} strokeLinecap="round" />
      <Path d="M19.2 8.4C20.8 6.7 22.8 6.3 25 7.1C23.8 9 22.1 9.7 19.9 9.2" fill={colors.green} />
      <Circle cx={11.2} cy={12.8} r={1.1} fill="white" opacity={0.22} />
    </Svg>
  );
}

function GrapeIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={16} cy={10.2} r={3.1} fill="#6D4DD0" />
      <Circle cx={12.5} cy={13.8} r={3.2} fill="#7A5BDC" />
      <Circle cx={19.5} cy={13.8} r={3.2} fill="#7A5BDC" />
      <Circle cx={11.2} cy={18.2} r={3.2} fill="#6D4DD0" />
      <Circle cx={16} cy={18.8} r={3.4} fill="#8A67E3" />
      <Circle cx={20.8} cy={18.2} r={3.2} fill="#6D4DD0" />
      <Circle cx={16} cy={23.2} r={3.1} fill="#7A5BDC" />
      <Path d="M16 6.8V4.4" stroke={colors.greenDark} strokeWidth={1.7} strokeLinecap="round" />
      <Path d="M16.5 5.1C18.5 3.9 20.3 4.1 21.8 5.7C20 7.1 18.2 7.2 16.7 6.1" fill={colors.green} />
      <Circle cx={14.3} cy={9.1} r={0.9} fill="white" opacity={0.2} />
    </Svg>
  );
}

function LemonIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={16} cy={16} rx={10.5} ry={8.5} fill="#E6B100" />
      <Ellipse cx={16} cy={16} rx={9} ry={7} fill={colors.gold} />
      <Path d="M16 9V23M9 16H23M11 11L21 21M11 21L21 11" stroke="#FFF4C8" strokeWidth={1.3} opacity={0.65} />
      <Circle cx={12} cy={12} r={1.3} fill="white" opacity={0.25} />
    </Svg>
  );
}

function LeafyIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 18C8 11 13 6 20 6C20 13 15 18 8 18Z" fill={colors.green} />
      <Path d="M24 22C17 22 12 17 12 10C19 10 24 15 24 22Z" fill="#6DD42B" />
      <Path d="M10 20C14 16 18 12 21 9" stroke={colors.greenDark} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M13 23C16 20 19 17 22 14" stroke={colors.greenDark} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

function HerbIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 26V8" stroke={colors.greenDark} strokeWidth={2} strokeLinecap="round" />
      <Ellipse cx={12} cy={11} rx={4} ry={2.5} transform="rotate(-30 12 11)" fill={colors.green} />
      <Ellipse cx={20} cy={11} rx={4} ry={2.5} transform="rotate(30 20 11)" fill="#69D62A" />
      <Ellipse cx={12} cy={17} rx={4} ry={2.5} transform="rotate(-30 12 17)" fill={colors.green} />
      <Ellipse cx={20} cy={17} rx={4} ry={2.5} transform="rotate(30 20 17)" fill="#69D62A" />
      <Circle cx={14} cy={9} r={1} fill="white" opacity={0.25} />
    </Svg>
  );
}

function SpiceIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={10} y={8} width={12} height={17} rx={4} fill={colors.coralDark} />
      <Rect x={10} y={10} width={12} height={15} rx={4} fill={colors.coral} />
      <Rect x={11} y={6} width={10} height={4} rx={1.5} fill={colors.redDark} />
      <Circle cx={14} cy={17} r={1.1} fill="#FFD2C7" />
      <Circle cx={17} cy={19} r={1.1} fill="#FFD2C7" />
      <Circle cx={19} cy={15} r={1.1} fill="#FFD2C7" />
    </Svg>
  );
}

function VanillaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={10} y={8} width={12} height={16} rx={3.2} fill="#F2D8AE" />
      <Rect x={10} y={10} width={12} height={14} rx={3.2} fill="#F8E8CC" />
      <Rect x={11} y={6} width={10} height={4} rx={1.4} fill="#946746" />
      <Path d="M14.2 14.2C15.1 13.7 16.2 13.6 17.8 13.9" stroke="#B78256" strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M20.5 20.5L24.2 26.2" stroke="#5F3B2A" strokeWidth={2} strokeLinecap="round" />
      <Path d="M18.2 21.5L22.6 27.2" stroke="#7A4D36" strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function AppleIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={13} cy={17} r={7.5} fill={colors.redDark} opacity={0.35} />
      <Circle cx={19} cy={17} r={7.5} fill={colors.redDark} opacity={0.35} />
      <Circle cx={13} cy={16} r={7.5} fill={colors.red} />
      <Circle cx={19} cy={16} r={7.5} fill="#FF6767" />
      <Path d="M16 9V5" stroke="#6D3D1C" strokeWidth={2} strokeLinecap="round" />
      <Path d="M17 6C19 4.8 21 5.3 22 7C20 8 18.2 8 17 6Z" fill={colors.green} />
      <Circle cx={12} cy={13} r={1.4} fill="white" opacity={0.25} />
    </Svg>
  );
}

function BananaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M7 20C10 25 17 27.5 25 24L22.5 20C16.8 22.4 12.4 21.2 9.5 17.5L7 20Z" fill="#DCA400" />
      <Path d="M6 18C9 23 16 25.5 24 22L21.5 18C15.8 20.4 11.4 19.2 8.5 15.5L6 18Z" fill={colors.gold} />
      <Circle cx={6.8} cy={18.2} r={1.3} fill="#7B4E1D" />
      <Circle cx={24.2} cy={22} r={1.2} fill="#7B4E1D" />
      <Path d="M10 16C13 17.8 16 18.1 19.5 17.2" stroke="#FCE7A0" strokeWidth={1.3} opacity={0.6} strokeLinecap="round" />
    </Svg>
  );
}

function BerryIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={12} cy={18} r={5} fill="#5E4BCA" />
      <Circle cx={18} cy={18} r={5} fill="#735CE0" />
      <Circle cx={15} cy={13} r={5} fill="#6A54D7" />
      <Path d="M15 8L16 5L17 8" stroke={colors.greenDark} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M13 9L10.5 7.5M17 9L19.5 7.5" stroke={colors.green} strokeWidth={1.4} strokeLinecap="round" />
      <Circle cx={13} cy={14} r={1.1} fill="white" opacity={0.3} />
    </Svg>
  );
}

function PineappleIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 18C9 13.4 12 10 16 10C20 10 23 13.4 23 18C23 22.4 20.1 25.3 16 25.3C11.9 25.3 9 22.4 9 18Z" fill="#DFA900" />
      <Path d="M10.8 18C10.8 14.5 13 12.2 16 12.2C19 12.2 21.2 14.5 21.2 18C21.2 21 19.1 22.9 16 22.9C12.9 22.9 10.8 21 10.8 18Z" fill="#F4C622" />
      <Path d="M16 10V7.2M13.7 10.2L11.7 7.9M18.3 10.2L20.3 7.9M12.5 8.2L14.4 5.6M19.5 8.2L17.6 5.6" stroke={colors.greenDark} strokeWidth={1.5} strokeLinecap="round" />
      <Path d="M12 15.3H20M12 18H20M12 20.7H20" stroke="#F8DF86" strokeWidth={1.1} opacity={0.7} />
      <Path d="M13.4 12.7V23M16 12.3V23.1M18.6 12.7V23" stroke="#E8B91A" strokeWidth={1.1} opacity={0.65} />
    </Svg>
  );
}

function MangoIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 19C8 12.8 12 9 17 9C21.3 9 24.3 12.1 24.3 16.8C24.3 22 20.7 26 15.4 26C11.1 26 8 23.1 8 19Z" fill="#F08B2E" />
      <Path d="M9.8 18.8C9.8 14.3 12.7 11.2 16.8 11.2C20.1 11.2 22.1 13.5 22.1 16.9C22.1 20.9 19.4 23.8 15.6 23.8C12.4 23.8 9.8 21.6 9.8 18.8Z" fill="#FFB347" />
      <Path d="M16.8 8.8C17.9 7 19.7 6.2 22 6.6C21.5 8.8 20.2 10.1 17.9 10.2" fill={colors.greenDark} />
      <Path d="M12 19.7C14.4 18.2 16.8 17.7 19.8 18.1" stroke="#FFD48D" strokeWidth={1.3} opacity={0.7} strokeLinecap="round" />
      <Circle cx={12.8} cy={14.2} r={1.2} fill="white" opacity={0.24} />
    </Svg>
  );
}

function PearIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M10 19.5C10 16.4 12.2 13.8 15.2 13.8H16.8C19.8 13.8 22 16.4 22 19.5C22 23.1 19.4 25.6 16 25.6C12.6 25.6 10 23.1 10 19.5Z" fill="#8BBC34" />
      <Path d="M11.8 19.5C11.8 17.3 13.3 15.5 15.4 15.5H16.6C18.7 15.5 20.2 17.3 20.2 19.5C20.2 22 18.4 23.8 16 23.8C13.6 23.8 11.8 22 11.8 19.5Z" fill="#A3D64A" />
      <Path d="M16 13.8V10.8C16 9.3 17 7.8 18.7 7.4C19.5 7.2 20.4 7.3 21.2 7.7L20.2 9.4C19.8 9.2 19.4 9.2 19 9.3C18.2 9.5 17.8 10.2 17.8 10.9V13.8H16Z" fill="#7EA72E" />
      <Path d="M14.2 10.1C15.3 9.4 16.4 9.1 18.1 9.2" stroke={colors.greenDark} strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={13.2} cy={16.8} r={1} fill="white" opacity={0.25} />
    </Svg>
  );
}

function PeachIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={16} cy={17} r={8.8} fill="#E77A53" />
      <Circle cx={16} cy={17} r={7.2} fill="#F9A26D" />
      <Path d="M16 8.2V6.1" stroke="#6C4325" strokeWidth={1.9} strokeLinecap="round" />
      <Path d="M16.6 6.5C18.3 5.3 20.2 5.4 21.8 6.9C20.2 8.1 18.6 8.2 17 7.3" fill={colors.green} />
      <Path d="M16 10.5V23.5" stroke="#E08755" strokeWidth={1.2} opacity={0.5} />
      <Circle cx={12.8} cy={14.3} r={1.2} fill="white" opacity={0.22} />
    </Svg>
  );
}

function CherryIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={12.5} cy={18.8} r={4.8} fill="#C73232" />
      <Circle cx={19.5} cy={18.8} r={4.8} fill="#DF3F3F" />
      <Path d="M12.8 14.2C12.3 10.5 13.6 7.8 16.2 6.2" stroke={colors.greenDark} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M19.2 14.2C20 10.6 18.8 7.8 16.1 6.2" stroke={colors.greenDark} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M16.1 6.2C17.5 5.1 19.1 4.9 20.7 5.6C20 7.1 18.8 7.8 17.1 7.7" fill={colors.green} />
      <Circle cx={11.2} cy={16.4} r={0.9} fill="white" opacity={0.25} />
      <Circle cx={18.2} cy={16.4} r={0.9} fill="white" opacity={0.25} />
    </Svg>
  );
}

function DateFruitIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={12.8} cy={17.2} rx={4} ry={6.2} fill="#995C2F" />
      <Ellipse cx={19.2} cy={17.2} rx={4} ry={6.2} fill="#B06E3D" />
      <Path d="M12.8 12.1C13.6 11.5 14.5 11.5 15.3 12.1M19.2 12.1C20 11.5 20.9 11.5 21.7 12.1" stroke="#C68A59" strokeWidth={1.1} strokeLinecap="round" />
      <Path d="M11.7 10.8C12 9.6 12.8 8.9 14 8.5" stroke={colors.greenDark} strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M18.1 10.8C18.4 9.6 19.2 8.9 20.4 8.5" stroke={colors.greenDark} strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={11.8} cy={14.8} r={0.8} fill="white" opacity={0.2} />
    </Svg>
  );
}

function WatermelonIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6.5 22.8C7.8 15.3 11.3 10 16 10C20.7 10 24.2 15.3 25.5 22.8H6.5Z" fill="#2E9F4D" />
      <Path d="M8.6 22.8C9.7 16.6 12.5 12.2 16 12.2C19.5 12.2 22.3 16.6 23.4 22.8H8.6Z" fill="#FFFFFF" />
      <Path d="M9.6 22.8C10.6 17.2 13 13.6 16 13.6C19 13.6 21.4 17.2 22.4 22.8H9.6Z" fill="#F65E6E" />
      <Circle cx={12.8} cy={18.4} r={0.8} fill="#3A2121" />
      <Circle cx={16} cy={17.2} r={0.8} fill="#3A2121" />
      <Circle cx={19.2} cy={18.4} r={0.8} fill="#3A2121" />
      <Circle cx={14.4} cy={20.3} r={0.8} fill="#3A2121" />
      <Circle cx={17.6} cy={20.3} r={0.8} fill="#3A2121" />
    </Svg>
  );
}

function KiwiIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={16} cy={16} r={10} fill="#8B5A33" />
      <Circle cx={16} cy={16} r={8.2} fill="#7FC84D" />
      <Circle cx={16} cy={16} r={2.1} fill="#F4F2D8" />
      <Path d="M16 16L16 8.8M16 16L20.4 9.8M16 16L23.2 12M16 16L23.2 20M16 16L20.4 22.2M16 16L16 23.2M16 16L11.6 22.2M16 16L8.8 20M16 16L8.8 12M16 16L11.6 9.8" stroke="#EAF3C7" strokeWidth={1.1} />
      <Circle cx={16} cy={9.8} r={0.7} fill="#2F261C" />
      <Circle cx={21.2} cy={12.2} r={0.7} fill="#2F261C" />
      <Circle cx={22.2} cy={17} r={0.7} fill="#2F261C" />
      <Circle cx={18.8} cy={21.5} r={0.7} fill="#2F261C" />
      <Circle cx={13.2} cy={21.5} r={0.7} fill="#2F261C" />
      <Circle cx={9.8} cy={17} r={0.7} fill="#2F261C" />
      <Circle cx={10.8} cy={12.2} r={0.7} fill="#2F261C" />
    </Svg>
  );
}

function JuiceIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={9.5} y={8} width={13} height={18} rx={4} fill="#D8792E" />
      <Rect x={9.5} y={10} width={13} height={16} rx={4} fill="#F79B45" />
      <Rect x={10.8} y={6} width={10.4} height={4} rx={1.5} fill="#7A7A7A" />
      <Path d="M16 10.8L20.2 5.8" stroke="#C9DDE9" strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx={13.4} cy={15.8} r={1.1} fill="#FFD7A9" />
      <Circle cx={17.8} cy={17.1} r={1} fill="#FFD7A9" />
      <Path d="M12.8 13.6C14.2 12.9 15.7 12.8 17.9 13.2" stroke="#FFBE7A" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function EggIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 4C11 4 8 9 8 15C8 21.5 11.8 27 16 27C20.2 27 24 21.5 24 15C24 9 21 4 16 4Z" fill="#F9F3E8" />
      <Path d="M16 7C12.7 7 10.5 10.5 10.5 15.5C10.5 20.5 13.1 24 16 24C18.9 24 21.5 20.5 21.5 15.5C21.5 10.5 19.3 7 16 7Z" fill="#FFFDF8" />
      <Circle cx={16} cy={17} r={4.2} fill="#FFC83D" />
      <Circle cx={14.5} cy={15.5} r={1.2} fill="white" opacity={0.35} />
    </Svg>
  );
}

function CreamIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 20C9 15.2 12 11.8 16 11.8C20 11.8 23 15.2 23 20C23 23.7 20.4 26.2 16 26.2C11.6 26.2 9 23.7 9 20Z" fill="#E6EBEF" />
      <Path d="M10.8 20C10.8 16.7 12.9 14.3 16 14.3C19.1 14.3 21.2 16.7 21.2 20C21.2 22.7 19.3 24.4 16 24.4C12.7 24.4 10.8 22.7 10.8 20Z" fill="#F7FAFD" />
      <Path d="M16 11.8V8.8C16 7.7 16.8 6.8 17.9 6.8H19.5V8.7H18.2C17.8 8.7 17.6 8.9 17.6 9.3V11.8H16Z" fill="#B9C7D3" />
      <Path d="M13.2 17.5C14.6 16.8 15.9 16.8 17.8 17.2" stroke="#D7E0E8" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={13.1} cy={15.2} r={1} fill="white" opacity={0.35} />
    </Svg>
  );
}

function MilkIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={10} y={6} width={12} height={22} rx={4} fill="#B7D5FF" />
      <Rect x={10} y={9} width={12} height={19} rx={4} fill="#EAF3FF" />
      <Rect x={12} y={4} width={8} height={4} rx={1.5} fill={colors.blueDark} />
      <Rect x={12} y={12} width={8} height={8} rx={2} fill="#C9E0FF" />
      <Path d="M14 14H18V18H14V14Z" fill="#9FC8FF" />
      <Path d="M12.5 10C13.6 9.3 14.8 9 16.5 9" stroke="white" strokeWidth={1.4} opacity={0.8} strokeLinecap="round" />
    </Svg>
  );
}

function CheeseIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6 23L24 10L27 23H6Z" fill="#E6B100" />
      <Path d="M6 21L24 8L27 21H6Z" fill={colors.gold} />
      <Circle cx={15} cy={15} r={2.2} fill="#E6B100" />
      <Circle cx={20} cy={18} r={1.6} fill="#E6B100" />
      <Circle cx={11} cy={19} r={1.8} fill="#E6B100" />
      <Path d="M10 13C12 11.7 14.6 11 17 11" stroke="#FFF0B8" strokeWidth={1.5} opacity={0.6} strokeLinecap="round" />
    </Svg>
  );
}

function ButterIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={6} y={12} width={20} height={11} rx={3} fill="#E2A700" />
      <Rect x={6} y={10} width={20} height={11} rx={3} fill={colors.gold} />
      <Path d="M8 10L11 7H21L24 10H8Z" fill="#FFD95F" />
      <Path d="M11 14H21" stroke="#FFEAA1" strokeWidth={1.5} opacity={0.7} />
      <Circle cx={11} cy={12} r={1.2} fill="white" opacity={0.25} />
    </Svg>
  );
}

function YogurtIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 12H23L21.5 24H10.5L9 12Z" fill={colors.blueDark} />
      <Path d="M10 12H22L20.8 22.5H11.2L10 12Z" fill={colors.blue} />
      <Path d="M11 12C11 9.5 13.2 8 16 8C18.8 8 21 9.5 21 12H11Z" fill="#F7FBFF" />
      <Path d="M23 9L26 6" stroke={colors.greyDark} strokeWidth={2} strokeLinecap="round" />
      <Path d="M13 14C14.5 13.4 16.2 13.2 18.3 13.5" stroke="white" strokeWidth={1.5} opacity={0.7} strokeLinecap="round" />
    </Svg>
  );
}

function ChickenIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M10 20C10 14.5 13.5 10 18.5 10C23.5 10 27 14.5 27 20C27 23.9 24.3 27 20.5 27H16.5C12.7 27 10 23.9 10 20Z" fill="#E0895E" />
      <Path d="M12 20C12 15.8 14.6 12.5 18.5 12.5C22.4 12.5 25 15.8 25 20C25 22.7 23.1 24.8 20.5 24.8H16.5C13.9 24.8 12 22.7 12 20Z" fill="#F4A97D" />
      <Path d="M6 16L12 20L6 24L4 22V18L6 16Z" fill="#F2E6D9" />
      <Circle cx={5} cy={18.5} r={1.9} fill="#FFF6EC" />
      <Circle cx={5} cy={21.5} r={1.9} fill="#FFF6EC" />
      <Circle cx={15} cy={15} r={1.4} fill="white" opacity={0.25} />
    </Svg>
  );
}

function DuckIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9.5 20C9.5 14.9 13 11 17.6 11C22.2 11 25.5 14.9 25.5 20C25.5 23.7 22.9 26.3 19.4 26.3H15.6C12.1 26.3 9.5 23.7 9.5 20Z" fill="#8B4D2E" />
      <Path d="M11.3 20C11.3 16.3 13.8 13.6 17.6 13.6C21.4 13.6 23.7 16.3 23.7 20C23.7 22.6 21.9 24.3 19.4 24.3H15.6C13.1 24.3 11.3 22.6 11.3 20Z" fill="#A9643D" />
      <Path d="M6.2 16.5L11 20L6.2 23.5L4.8 21.8V18.2L6.2 16.5Z" fill="#E7D2BC" />
      <Path d="M5.2 19.2H7.1M5.2 20.8H7.1" stroke="#C9854D" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={14.6} cy={15.8} r={1} fill="white" opacity={0.22} />
    </Svg>
  );
}

function TurkeyIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 20C9 14.8 12.6 10.6 17.5 10.6C22.4 10.6 26 14.8 26 20C26 23.8 23.3 26.8 19.6 26.8H15.4C11.7 26.8 9 23.8 9 20Z" fill="#C27A52" />
      <Path d="M11 20C11 16.1 13.6 13 17.5 13C21.4 13 24 16.1 24 20C24 22.7 22.1 24.7 19.6 24.7H15.4C12.9 24.7 11 22.7 11 20Z" fill="#DE9A6E" />
      <Path d="M6 16L10.8 20L6 24L4.4 22.4V17.6L6 16Z" fill="#F3E4D3" />
      <Circle cx={5.6} cy={18.3} r={1.6} fill="#FFF5EA" />
      <Circle cx={5.6} cy={21.7} r={1.6} fill="#FFF5EA" />
      <Path d="M14 15.3C15.5 14.6 17 14.5 19 14.9" stroke="#EAB48F" strokeWidth={1.3} opacity={0.7} strokeLinecap="round" />
    </Svg>
  );
}

function BeefIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6 17C6 10.5 11 7 16 7C21.5 7 26 10.5 26 16.5C26 22.5 21 26 15.5 26C10 26 6 22.5 6 17Z" fill="#A83B3B" />
      <Path d="M8.5 17C8.5 12 12.3 9.5 16 9.5C20.2 9.5 23.5 12.2 23.5 16.5C23.5 20.9 19.8 23.5 15.8 23.5C11.7 23.5 8.5 20.9 8.5 17Z" fill="#C84B4B" />
      <Ellipse cx={16.5} cy={16.8} rx={3.8} ry={2.9} fill="#F3B9B9" />
      <Ellipse cx={16.5} cy={16.8} rx={2.2} ry={1.7} fill="#FBE3E3" />
      <Circle cx={12} cy={13} r={1.2} fill="white" opacity={0.2} />
    </Svg>
  );
}

function PorkIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6 18C6 11.3 10.8 8 16 8C21.2 8 26 11.3 26 18C26 23.5 21.5 26 16 26C10.5 26 6 23.5 6 18Z" fill="#D36A8A" />
      <Path d="M8.5 18C8.5 13 12 10.5 16 10.5C20 10.5 23.5 13 23.5 18C23.5 21.6 20.4 23.8 16 23.8C11.6 23.8 8.5 21.6 8.5 18Z" fill="#F38BB0" />
      <Ellipse cx={16} cy={18} rx={4.2} ry={3.3} fill="#FAD2DF" />
      <Circle cx={14.5} cy={18} r={0.9} fill="#C95F84" />
      <Circle cx={17.5} cy={18} r={0.9} fill="#C95F84" />
      <Circle cx={12} cy={13.5} r={1.2} fill="white" opacity={0.2} />
    </Svg>
  );
}

function LambIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={16} cy={17} r={7.2} fill="#EFE7DC" />
      <Circle cx={12.2} cy={14.2} r={3.1} fill="#F7F1E8" />
      <Circle cx={19.8} cy={14.2} r={3.1} fill="#F7F1E8" />
      <Circle cx={11.2} cy={18.5} r={3.1} fill="#F7F1E8" />
      <Circle cx={20.8} cy={18.5} r={3.1} fill="#F7F1E8" />
      <Circle cx={16} cy={20.2} r={5.2} fill="#F5EEE3" />
      <Ellipse cx={16} cy={20.8} rx={3.5} ry={2.7} fill="#E8C9B0" />
      <Circle cx={14.6} cy={20.6} r={0.7} fill="#6E4B3E" />
      <Circle cx={17.4} cy={20.6} r={0.7} fill="#6E4B3E" />
      <Path d="M14.8 22.2C15.3 22.8 16.7 22.8 17.2 22.2" stroke="#B78B72" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function CodIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={15.2} cy={16} rx={8.4} ry={5.9} fill="#5A6F82" />
      <Ellipse cx={15.2} cy={16} rx={6.9} ry={4.8} fill="#7B92A6" />
      <Path d="M21.6 16L27 11.5V20.5L21.6 16Z" fill="#4A5E70" />
      <Path d="M10.2 14C12 14.8 14.1 15.2 16.8 15M10.2 17.1C12 17.9 14.1 18.3 16.8 18.1" stroke="#BFD0DD" strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M8.9 16H19.1" stroke="#3F5364" strokeWidth={1.2} opacity={0.55} />
      <Circle cx={12.2} cy={14.5} r={1} fill="#233340" />
    </Svg>
  );
}

function FishIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={15} cy={16} rx={8.5} ry={6.2} fill={colors.blueDark} />
      <Ellipse cx={15} cy={16} rx={7} ry={5} fill={colors.blue} />
      <Path d="M21.5 16L27 11V21L21.5 16Z" fill={colors.blueDark} />
      <Circle cx={12} cy={15} r={1.2} fill="#0D3950" />
      <Path d="M8.5 16H19.2" stroke="#82D4FF" strokeWidth={1.3} opacity={0.7} />
      <Path d="M10 13.5H18M10 18.5H18" stroke="#82D4FF" strokeWidth={1.2} opacity={0.55} />
    </Svg>
  );
}

function SalmonIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={15.2} cy={16} rx={8.2} ry={5.9} fill="#E56E63" />
      <Ellipse cx={15.2} cy={16} rx={6.8} ry={4.8} fill="#F38E82" />
      <Path d="M21.4 16L26.6 11.6V20.4L21.4 16Z" fill="#D55E55" />
      <Path d="M10.4 13.8C12.2 14.6 14.2 15 16.8 14.8M10.4 17.2C12.2 18 14.2 18.4 16.8 18.2" stroke="#FFD1C8" strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M8.8 16H18.8" stroke="#C55149" strokeWidth={1.2} opacity={0.5} />
      <Circle cx={12.2} cy={14.5} r={1} fill="#7A2A2A" />
    </Svg>
  );
}

function TunaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={15.2} cy={16} rx={8.4} ry={5.9} fill="#4A82A8" />
      <Ellipse cx={15.2} cy={16} rx={6.9} ry={4.8} fill="#66A2C7" />
      <Path d="M21.6 16L27 11.5V20.5L21.6 16Z" fill="#3D6E8F" />
      <Path d="M10.2 14C12 14.8 14.1 15.2 16.8 15M10.2 17.1C12 17.9 14.1 18.3 16.8 18.1" stroke="#A9D0E6" strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M8.9 16H19.1" stroke="#2F5A76" strokeWidth={1.2} opacity={0.55} />
      <Circle cx={12.2} cy={14.5} r={1} fill="#123348" />
    </Svg>
  );
}

function ShrimpIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M24 18C24 23 20 27 15 27C11 27 8 24.5 8 21C8 17.8 10.6 15.5 13.5 15.5C15.8 15.5 17.5 17 17.5 19C17.5 20.8 16.2 22 14.7 22"
        stroke={colors.coralDark}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Path
        d="M23 17.5C23 22 19.5 25.5 15 25.5C11.6 25.5 9.2 23.4 9.2 20.7C9.2 18.5 11 16.8 13.2 16.8C14.8 16.8 16 17.8 16 19.2C16 20.3 15.2 21.1 14.2 21.1"
        stroke={colors.coral}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Circle cx={22.5} cy={15.5} r={1.1} fill="#371A16" />
      <Path d="M24 14L27 12M24.5 16L28 16" stroke={colors.coralDark} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

function CrabIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={16} cy={18.5} rx={6.4} ry={4.6} fill="#D85A4B" />
      <Ellipse cx={16} cy={18.5} rx={4.8} ry={3.5} fill="#F07A67" />
      <Path d="M9 17.5L5.5 14.5L9 13.5L10.2 15.4L9 17.5Z" fill="#D85A4B" />
      <Path d="M23 17.5L26.5 14.5L23 13.5L21.8 15.4L23 17.5Z" fill="#D85A4B" />
      <Path d="M8.7 20.5L5.2 22.8M10 22.8L6.8 25.2M23.3 20.5L26.8 22.8M22 22.8L25.2 25.2" stroke="#C94A3C" strokeWidth={1.5} strokeLinecap="round" />
      <Circle cx={13.8} cy={17.8} r={0.8} fill="#4A1D1D" />
      <Circle cx={18.2} cy={17.8} r={0.8} fill="#4A1D1D" />
    </Svg>
  );
}

function ClamIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M7 20C7 14 11 9.5 16 9.5C21 9.5 25 14 25 20H7Z" fill="#B67D5A" />
      <Path d="M9 20C9 15.3 12.2 12 16 12C19.8 12 23 15.3 23 20H9Z" fill="#D99E77" />
      <Path d="M7 20C7 23.8 10.9 26.5 16 26.5C21.1 26.5 25 23.8 25 20H7Z" fill="#E8B992" />
      <Path d="M10.5 19.4V23.8M13.4 18.8V24.5M16 18.6V24.8M18.6 18.8V24.5M21.5 19.4V23.8" stroke="#C98D68" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={12.4} cy={14.2} r={1.1} fill="white" opacity={0.24} />
    </Svg>
  );
}

function LobsterIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={16} cy={17.5} rx={4.6} ry={6.1} fill="#D05345" />
      <Ellipse cx={16} cy={17.5} rx={3.3} ry={4.7} fill="#EA6B5A" />
      <Path d="M11.6 14.4L8.8 11.8L11.4 10.8L13.2 12.3L11.6 14.4Z" fill="#D05345" />
      <Path d="M20.4 14.4L23.2 11.8L20.6 10.8L18.8 12.3L20.4 14.4Z" fill="#D05345" />
      <Path d="M13 22.7L11.3 25.8M15 23.4L14 27M19 22.7L20.7 25.8M17 23.4L18 27" stroke="#C44739" strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M16 10.4V8.4M14.8 10.5L13.8 8.8M17.2 10.5L18.2 8.8" stroke="#C44739" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={15.2} cy={15.8} r={0.7} fill="#4B1D1A" />
      <Circle cx={16.8} cy={15.8} r={0.7} fill="#4B1D1A" />
    </Svg>
  );
}

function OctopusIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 18C8 12.8 11.4 9 16 9C20.6 9 24 12.8 24 18V22H8V18Z" fill="#A35CCB" />
      <Path d="M10 18C10 14.3 12.4 11.8 16 11.8C19.6 11.8 22 14.3 22 18V20.5H10V18Z" fill="#BA73E0" />
      <Path d="M10 22C10 24 11.3 25.5 13 25.5C14.7 25.5 16 24 16 22M16 22C16 24 17.3 25.5 19 25.5C20.7 25.5 22 24 22 22" stroke="#9151B8" strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx={13.8} cy={17.2} r={0.8} fill="#4E2A63" />
      <Circle cx={18.2} cy={17.2} r={0.8} fill="#4E2A63" />
      <Circle cx={13.8} cy={22.7} r={0.7} fill="#DDA9F3" />
      <Circle cx={16} cy={23.4} r={0.7} fill="#DDA9F3" />
      <Circle cx={18.2} cy={22.7} r={0.7} fill="#DDA9F3" />
    </Svg>
  );
}

function TofuIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 12L16 8L23 12L16 16L9 12Z" fill="#E6EDF4" />
      <Path d="M9 12V20L16 24V16L9 12Z" fill="#D8E2EC" />
      <Path d="M23 12V20L16 24V16L23 12Z" fill="#C7D6E3" />
      <Circle cx={14} cy={14} r={0.8} fill="#B7C5D3" />
      <Circle cx={17.5} cy={17.5} r={0.8} fill="#B7C5D3" />
    </Svg>
  );
}

function EdamameIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6.8 19.8C6.8 16.3 9.6 13.5 13.2 13.5C16.8 13.5 19.6 16.3 19.6 19.8C19.6 22.8 17.2 25 14 25C10 25 6.8 22.8 6.8 19.8Z" fill="#5CBF3A" />
      <Path d="M12.4 19.8C12.4 16.3 15.2 13.5 18.8 13.5C22.4 13.5 25.2 16.3 25.2 19.8C25.2 22.8 22.8 25 19.6 25C15.6 25 12.4 22.8 12.4 19.8Z" fill="#70CF4A" />
      <Path d="M9.4 15.9C10.8 15.1 12.1 15.1 13.3 16M15 15.9C16.4 15.1 17.7 15.1 18.9 16M20.6 15.9C22 15.1 23.3 15.1 24.5 16" stroke="#A7E88E" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M10 14.1L8.8 11.8M15.6 13.8L15 11.3M21.4 14.1L22.6 11.8" stroke={colors.greenDark} strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={10.7} cy={17.5} r={0.8} fill="white" opacity={0.22} />
    </Svg>
  );
}

function QuinoaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M7 17C7 22.8 11 27 16 27C21 27 25 22.8 25 17H7Z" fill={colors.blueDark} />
      <Path d="M9 17C9 21.2 12 24.2 16 24.2C20 24.2 23 21.2 23 17H9Z" fill={colors.blue} />
      <Path d="M9 17C9 13.8 12 11.3 16 11.3C20 11.3 23 13.8 23 17H9Z" fill="#F6EFE2" />
      <Circle cx={12.7} cy={15.6} r={1} fill="#D9CBB2" />
      <Circle cx={15.4} cy={14.6} r={1} fill="#CDAF87" />
      <Circle cx={18.2} cy={15.8} r={1} fill="#E0D2BC" />
      <Circle cx={14.1} cy={16.9} r={1} fill="#D8B98F" />
      <Circle cx={17.1} cy={17} r={1} fill="#CABEA8" />
    </Svg>
  );
}

function BarleyIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 26V8" stroke={colors.greenDark} strokeWidth={1.7} strokeLinecap="round" />
      <Ellipse cx={13.1} cy={11.8} rx={1.8} ry={3.6} transform="rotate(-22 13.1 11.8)" fill="#D5B477" />
      <Ellipse cx={18.9} cy={13.8} rx={1.8} ry={3.6} transform="rotate(22 18.9 13.8)" fill="#E2C28D" />
      <Ellipse cx={13.1} cy={17.1} rx={1.8} ry={3.6} transform="rotate(-22 13.1 17.1)" fill="#D5B477" />
      <Ellipse cx={18.9} cy={19.2} rx={1.8} ry={3.6} transform="rotate(22 18.9 19.2)" fill="#E2C28D" />
      <Path d="M14.2 9.8C15.1 9.2 16.1 9 17.4 9.1" stroke={colors.green} strokeWidth={1.1} strokeLinecap="round" />
    </Svg>
  );
}

function LentilIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={12} cy={16.8} r={3.5} fill="#C66E3C" />
      <Circle cx={17.5} cy={15.2} r={3.5} fill="#D7834D" />
      <Circle cx={20.2} cy={19.2} r={3.5} fill="#B45D2F" />
      <Circle cx={15.2} cy={20.4} r={3.5} fill="#CC7745" />
      <Circle cx={10} cy={20.1} r={3.2} fill="#A8532C" />
      <Circle cx={13.4} cy={13.2} r={0.9} fill="#E3A57A" />
      <Circle cx={18.9} cy={13.9} r={0.9} fill="#E3A57A" />
    </Svg>
  );
}

function ChickpeaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M11.2 10.2C14.1 10.2 16.2 12.4 16.2 15.1C16.2 17.9 14.1 20.1 11.2 20.1C8.6 20.1 6.7 18.2 6.7 15.7C6.7 12.9 8.7 10.2 11.2 10.2Z" fill="#D2A55D" />
      <Path d="M20.8 11.1C23.7 11.1 25.8 13.3 25.8 16.1C25.8 18.8 23.7 21 20.8 21C18.2 21 16.3 19.1 16.3 16.5C16.3 13.7 18.3 11.1 20.8 11.1Z" fill="#E2BA76" />
      <Path d="M10.1 14.1C11.4 13.3 12.7 13.3 13.9 14.2" stroke="#F1D9A9" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M19.7 15C21 14.2 22.3 14.2 23.5 15.1" stroke="#F1D9A9" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={9.6} cy={12.3} r={0.9} fill="white" opacity={0.22} />
    </Svg>
  );
}

function RiceIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6 17C6 23 10.5 27 16 27C21.5 27 26 23 26 17H6Z" fill={colors.blueDark} />
      <Path d="M8 17C8 21.5 11.6 24.5 16 24.5C20.4 24.5 24 21.5 24 17H8Z" fill={colors.blue} />
      <Path d="M8 17C8 13.2 11.6 10 16 10C20.4 10 24 13.2 24 17H8Z" fill="#F9F7F2" />
      <Ellipse cx={13} cy={15.2} rx={1.4} ry={0.9} fill="white" />
      <Ellipse cx={16} cy={13.8} rx={1.5} ry={0.9} fill="white" />
      <Ellipse cx={19} cy={15.2} rx={1.3} ry={0.8} fill="white" />
    </Svg>
  );
}

function OatIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 26V9" stroke={colors.greenDark} strokeWidth={1.8} strokeLinecap="round" />
      <Ellipse cx={13} cy={13} rx={2.2} ry={4} transform="rotate(-22 13 13)" fill="#D4B379" />
      <Ellipse cx={19} cy={15.5} rx={2.2} ry={4} transform="rotate(22 19 15.5)" fill="#E0C08A" />
      <Ellipse cx={13} cy={19} rx={2.2} ry={4} transform="rotate(-22 13 19)" fill="#D4B379" />
      <Ellipse cx={19} cy={21.5} rx={2.2} ry={4} transform="rotate(22 19 21.5)" fill="#E0C08A" />
      <Path d="M14.2 10.5C15.2 10 16.2 9.8 17.5 9.9" stroke={colors.green} strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function PastaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={5} y={9} width={22} height={14} rx={7} fill="#F9C66D" />
      <Path d="M8 13C10 11 13 11 16 13C19 15 22 15 24 13" stroke="#E8A43A" strokeWidth={2} strokeLinecap="round" />
      <Path d="M8 17C10 15 13 15 16 17C19 19 22 19 24 17" stroke="#E8A43A" strokeWidth={2} strokeLinecap="round" />
      <Path d="M8 21C10 19 13 19 16 21C19 23 22 23 24 21" stroke="#E8A43A" strokeWidth={2} strokeLinecap="round" />
      <Circle cx={10} cy={11} r={1.2} fill="white" opacity={0.25} />
    </Svg>
  );
}

function NoodleIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6 17C6 23 10.5 27 16 27C21.5 27 26 23 26 17H6Z" fill="#A5552D" />
      <Path d="M8 17C8 21.5 11.6 24.5 16 24.5C20.4 24.5 24 21.5 24 17H8Z" fill="#C46B3A" />
      <Path d="M9 16C10.5 14 12.5 14 14 16C15.5 18 17.5 18 19 16C20.5 14 22.5 14 23 16" stroke="#FFD88C" strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M9 19C10.5 17 12.5 17 14 19C15.5 21 17.5 21 19 19C20.5 17 22.5 17 23 19" stroke="#FFD88C" strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M20 9L24 6" stroke={colors.greyDark} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function BreadIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6 20C6 12.5 10.5 8 16 8C21.5 8 26 12.5 26 20V24H6V20Z" fill="#C7874A" />
      <Path d="M8 20C8 14.2 11.4 10.8 16 10.8C20.6 10.8 24 14.2 24 20V22H8V20Z" fill="#E8AB69" />
      <Path d="M12 14.5V20M16 13.5V20M20 14.5V20" stroke="#D29357" strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M10 12.5C12 11.2 14 10.8 16.2 10.8" stroke="#F7D1A2" strokeWidth={1.4} opacity={0.45} strokeLinecap="round" />
    </Svg>
  );
}

function FlourIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 8H23L21 25H11L9 8Z" fill="#C9B495" />
      <Path d="M10 8H22L20.5 23H11.5L10 8Z" fill="#E9D7BE" />
      <Rect x={10} y={12} width={12} height={6} rx={2} fill="#F6ECE0" />
      <Path d="M13 14C14.5 13.2 16.2 13.1 18.5 13.4" stroke="#D6C1A3" strokeWidth={1.3} strokeLinecap="round" />
      <Circle cx={13} cy={10.5} r={1} fill="white" opacity={0.35} />
    </Svg>
  );
}

function BeanIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M12 10C16 10 18.5 12.5 18.5 16.5C18.5 20.5 16 23 12 23C8.5 23 6.5 20.8 6.5 17.2C6.5 13.3 8.6 10 12 10Z" fill="#A4552D" />
      <Path d="M20 9C24 9 26.5 11.5 26.5 15.5C26.5 19.5 24 22 20 22C16.5 22 14.5 19.8 14.5 16.2C14.5 12.3 16.6 9 20 9Z" fill="#C46B3A" />
      <Path d="M9.5 14C11 12.8 12.6 12.8 14 13.8" stroke="#E4B690" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M17.5 13.2C19 12 20.6 12 22 13" stroke="#E4B690" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function NutIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M11 10C13.8 10 16 12.4 16 15.2C16 18 13.8 20.4 11 20.4C8.3 20.4 6.2 18.3 6.2 15.6C6.2 12.5 8.4 10 11 10Z" fill="#B4713D" />
      <Path d="M21 11.6C23.8 11.6 26 14 26 16.8C26 19.6 23.8 22 21 22C18.3 22 16.2 19.9 16.2 17.2C16.2 14.1 18.4 11.6 21 11.6Z" fill="#CB8750" />
      <Path d="M12.5 13C13.7 14.2 13.7 16 12.7 17.2" stroke="#E0B187" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M22.3 14.5C23.4 15.7 23.4 17.5 22.5 18.7" stroke="#E0B187" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M16 15.8L16.5 16.3" stroke="#925B31" strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

function ChocolateIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={7} y={9} width={18} height={14} rx={3} fill="#5A3A2D" />
      <Rect x={7} y={8} width={18} height={14} rx={3} fill="#6E4634" />
      <Rect x={9} y={10} width={4.5} height={4.5} rx={1} fill="#845946" />
      <Rect x={14} y={10} width={4.5} height={4.5} rx={1} fill="#845946" />
      <Rect x={19} y={10} width={4.5} height={4.5} rx={1} fill="#845946" />
      <Rect x={9} y={15} width={4.5} height={4.5} rx={1} fill="#845946" />
      <Rect x={14} y={15} width={4.5} height={4.5} rx={1} fill="#845946" />
      <Rect x={19} y={15} width={4.5} height={4.5} rx={1} fill="#845946" />
      <Circle cx={11} cy={10.8} r={0.8} fill="#A67A65" opacity={0.45} />
    </Svg>
  );
}

function GelatinIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 19.5C8 14 11.6 10.2 16 10.2C20.4 10.2 24 14 24 19.5C24 23.8 20.8 26.6 16 26.6C11.2 26.6 8 23.8 8 19.5Z" fill="#D45478" />
      <Path d="M10 19.2C10 15.2 12.6 12.5 16 12.5C19.4 12.5 22 15.2 22 19.2C22 22.2 19.6 24.2 16 24.2C12.4 24.2 10 22.2 10 19.2Z" fill="#EF7095" />
      <Path d="M10.6 16H21.4M10.2 19H21.8M10.8 22H21.2" stroke="#F8AFC3" strokeWidth={1.2} opacity={0.75} />
      <Circle cx={12.8} cy={14.6} r={1} fill="white" opacity={0.3} />
    </Svg>
  );
}

function BakingSodaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={9} y={8} width={14} height={17} rx={3.4} fill="#A4CEDF" />
      <Rect x={9} y={10} width={14} height={15} rx={3.4} fill="#C5E1EC" />
      <Rect x={10} y={6} width={12} height={4} rx={1.5} fill="#6D9DB1" />
      <Rect x={11} y={13} width={10} height={8} rx={2.1} fill="#EAF4F8" />
      <Path d="M14.4 15.6C13.5 15.6 12.8 16.2 12.8 17C12.8 17.8 13.5 18.3 14.4 18.3C15.5 18.3 16.2 18.8 16.2 19.7C16.2 20.6 15.4 21.2 14.3 21.2M14.4 14.8V21.9" stroke="#5B8DA3" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M17.8 16.1H19.2M17.2 17.2H19.8" stroke="#5B8DA3" strokeWidth={1.1} strokeLinecap="round" />
    </Svg>
  );
}

function BakingPowderIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 9H23L21.6 25H10.4L9 9Z" fill="#DABF92" />
      <Path d="M10 9H22L20.9 23.8H11.1L10 9Z" fill="#E9D4AE" />
      <Rect x={10.6} y={12.3} width={10.8} height={7.3} rx={2.2} fill="#F7ECD9" />
      <Path d="M12.9 16C12.9 14.9 13.7 14.1 14.8 14.1C15.9 14.1 16.7 14.9 16.7 16C16.7 17.1 15.9 17.9 14.8 17.9M14.8 13.3V18.7" stroke="#B99B6B" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M18 14.1H19.6M17.6 15.5H20M18 16.9H19.6" stroke="#B99B6B" strokeWidth={1.1} strokeLinecap="round" />
      <Path d="M13 10.8C14.2 10.2 15.2 10.1 16.8 10.2" stroke="#F1E2C9" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function SyrupIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={11} y={7} width={10} height={18} rx={3.2} fill="#A85D2D" />
      <Rect x={11} y={9} width={10} height={16} rx={3.2} fill="#C97A42" />
      <Rect x={12} y={5} width={8} height={4} rx={1.3} fill="#8C8C8C" />
      <Path d="M14 13H18V20H14V13Z" fill="#E3A166" />
      <Path d="M16 11.3C16 10.3 16.5 9.3 17.5 8.3C18.5 9.4 18.8 10.5 18.5 11.3C18.1 12.4 17.1 12.8 16 12.8C15.1 12.8 14.4 12.1 14.4 11.3C14.4 10.4 15.1 9.7 16 9.7" fill="#F3C28E" />
      <Circle cx={14.2} cy={11.8} r={1} fill="white" opacity={0.23} />
    </Svg>
  );
}

function WaterIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 5C19 8.8 23.2 13.4 23.2 18.1C23.2 22.4 19.9 25.8 16 25.8C12.1 25.8 8.8 22.4 8.8 18.1C8.8 13.4 13 8.8 16 5Z" fill="#69C6F4" />
      <Path d="M16 7.5C18.4 10.6 21.2 14 21.2 17.8C21.2 20.9 18.9 23.2 16 23.2C13.1 23.2 10.8 20.9 10.8 17.8C10.8 14 13.6 10.6 16 7.5Z" fill="#9BDDFB" />
      <Path d="M12.5 17.3C13.2 16 14.1 15.2 15.4 14.4" stroke="#CDEFFF" strokeWidth={1.3} strokeLinecap="round" />
      <Circle cx={13} cy={13.6} r={1} fill="white" opacity={0.25} />
    </Svg>
  );
}

function IceIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 12L16 8L23 12L16 16L9 12Z" fill="#D8EDFA" />
      <Path d="M9 12V20L16 24V16L9 12Z" fill="#C7E3F5" />
      <Path d="M23 12V20L16 24V16L23 12Z" fill="#B8DBEF" />
      <Path d="M16 8L23 12L16 16L9 12L16 8Z" stroke="#A4D0EA" strokeWidth={1.1} />
      <Circle cx={14} cy={14} r={0.8} fill="white" opacity={0.45} />
      <Circle cx={18} cy={17} r={0.8} fill="white" opacity={0.35} />
    </Svg>
  );
}

function WineIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M10 7H22V13.2C22 16.5 19.3 19.2 16 19.2C12.7 19.2 10 16.5 10 13.2V7Z" fill="#8A1F3A" />
      <Path d="M11.6 8.6H20.4V13.1C20.4 15.4 18.6 17.2 16 17.2C13.4 17.2 11.6 15.4 11.6 13.1V8.6Z" fill="#B82A4D" />
      <Path d="M16 19.2V24.4M13.3 24.4H18.7" stroke="#6F6F6F" strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M12.2 10.4H19.8" stroke="#D66E88" strokeWidth={1.1} opacity={0.55} />
      <Circle cx={13.2} cy={10.5} r={0.9} fill="white" opacity={0.2} />
    </Svg>
  );
}

function BeerIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={9} y={9} width={12} height={16} rx={3} fill="#D7921C" />
      <Rect x={9} y={11} width={12} height={14} rx={3} fill="#F4B735" />
      <Path d="M21 12.2C23.5 12.2 25.2 13.9 25.2 16C25.2 18.1 23.5 19.8 21 19.8" stroke="#C37F15" strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx={12} cy={9.6} r={2.2} fill="#FFF8EE" />
      <Circle cx={15} cy={8.8} r={2.4} fill="#FFF8EE" />
      <Circle cx={18.2} cy={9.7} r={2.1} fill="#FFF8EE" />
      <Path d="M12.1 14.8H17.9M12.1 17.2H17.9M12.1 19.6H17.9" stroke="#FFD97A" strokeWidth={1.1} opacity={0.6} />
    </Svg>
  );
}

function CoffeeIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={8} y={12} width={13} height={9} rx={3} fill="#C0D7E8" />
      <Rect x={8} y={11} width={13} height={9} rx={3} fill="#DCEAF5" />
      <Path d="M10 14H19V18.5H10V14Z" fill="#6E4634" />
      <Path d="M21 13.2C23.4 13.2 25 14.5 25 16.4C25 18.2 23.4 19.6 21 19.6" stroke="#B3CCDE" strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M12.5 10.6C11.8 9.3 11.8 8.2 12.6 7.1M16 10.6C15.3 9.3 15.3 8.2 16.1 7.1" stroke={colors.greyDark} strokeWidth={1.3} strokeLinecap="round" />
    </Svg>
  );
}

function TeaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 13H22V18.5C22 22.1 19.3 24.8 16 24.8H14C10.7 24.8 8 22.1 8 18.5V13Z" fill="#A0D978" />
      <Path d="M10 13H20V18.4C20 20.8 18.1 22.7 15.8 22.7H14.2C11.9 22.7 10 20.8 10 18.4V13Z" fill="#BEEA9A" />
      <Path d="M22 14C24.1 14 25.4 15.1 25.4 16.8C25.4 18.4 24.1 19.5 22 19.5" stroke="#93C56E" strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M14.7 10.5C15.9 9.7 17.2 9.5 18.8 9.9C17.9 11.8 16.7 12.6 15.2 12.2" fill={colors.greenDark} />
      <Path d="M12.5 11.8H19.5" stroke="#8CC964" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function YeastIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M9 8H23L21 25H11L9 8Z" fill="#B8936A" />
      <Path d="M10 8H22L20.7 23.5H11.3L10 8Z" fill="#D4B286" />
      <Rect x={10.3} y={11.2} width={11.4} height={7.5} rx={2} fill="#F2E2CB" />
      <Circle cx={13.2} cy={14.5} r={1} fill="#D4B286" />
      <Circle cx={16} cy={15.2} r={1} fill="#D4B286" />
      <Circle cx={18.8} cy={14.4} r={1} fill="#D4B286" />
      <Path d="M12.5 10C13.6 9.4 14.8 9.2 16.5 9.3" stroke="#EDD9BE" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function BrothIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M7 17C7 23 11 27 16 27C21 27 25 23 25 17H7Z" fill="#A5552D" />
      <Path d="M9 17C9 21.4 12 24.2 16 24.2C20 24.2 23 21.4 23 17H9Z" fill="#CC7A43" />
      <Path d="M9 17C9 14 12 11.8 16 11.8C20 11.8 23 14 23 17H9Z" fill="#F2C07A" />
      <Path d="M10.8 16.2C12.1 15.2 13.5 15.1 14.9 16.2C16.2 17.3 17.7 17.3 19.1 16.2C20.4 15.2 21.6 15.2 22.4 16" stroke="#FFE1B9" strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M8 14.5L6 11.5M24 14.5L26 11.5" stroke={colors.greyDark} strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

function SeaweedIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M10 26C10 21.5 9 17.2 8 12.5C7.1 8.6 9.7 5.8 12.7 5.8C14.4 5.8 15.8 7.2 15.8 8.9C15.8 10.7 14.5 11.9 13 12.8C12 13.4 11.2 14.2 11.2 15.8C11.2 19.4 13.2 22.8 13.2 26H10Z" fill="#1B7A57" />
      <Path d="M15 26C15 22.4 14.4 18.8 14.1 14.7C13.8 10.3 16.6 7 19.6 7C21.7 7 23.3 8.7 23.3 10.8C23.3 12.8 21.9 14.3 20.2 15.2C18.9 16 17.9 17.2 17.9 19.2C17.9 21.6 18.2 23.8 18.2 26H15Z" fill="#239469" />
      <Path d="M20.2 26C20.2 23.1 20.3 20.2 20.7 17.3C21 14.8 22 12.9 23.7 11.4C24.7 10.5 25.4 9.4 25.4 8C25.4 6.5 24.4 5.5 22.9 5.5C21.1 5.5 19.6 7 19.3 9.2" stroke="#44B684" strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M11.6 14.8C12.4 14 13.3 13.4 14.5 12.9M18.2 17.1C19.2 16.3 20.1 15.8 21.3 15.2" stroke="#5FD19D" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function MayonnaiseIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={10} y={8} width={12} height={17} rx={3.8} fill="#D9D9D0" />
      <Rect x={10} y={10} width={12} height={15} rx={3.8} fill="#F2F2EA" />
      <Rect x={11} y={6} width={10} height={4} rx={1.5} fill="#9F9F95" />
      <Rect x={11.6} y={13.2} width={8.8} height={6.8} rx={2} fill="#FFFDF3" />
      <Path d="M13.3 16.6C14.4 15.8 15.6 15.7 17.5 16.1" stroke="#D6D1C4" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={13.2} cy={11.9} r={0.9} fill="white" opacity={0.3} />
    </Svg>
  );
}

function MustardIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={11} y={6.8} width={10} height={19} rx={3.4} fill="#D4A600" />
      <Rect x={11} y={9} width={10} height={16.8} rx={3.4} fill="#F1C20F" />
      <Rect x={12.2} y={5} width={7.6} height={3.5} rx={1.2} fill="#7C7C7C" />
      <Rect x={12.2} y={13.1} width={7.6} height={7.2} rx={2} fill="#FFE38A" />
      <Path d="M13.9 16.3H18.3M13.9 18.1H17.4" stroke="#C89D00" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function KetchupIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={11} y={6.8} width={10} height={19} rx={3.4} fill="#952D2D" />
      <Rect x={11} y={9} width={10} height={16.8} rx={3.4} fill="#C93D3D" />
      <Rect x={12.2} y={5} width={7.6} height={3.5} rx={1.2} fill="#7C7C7C" />
      <Rect x={12.2} y={13.1} width={7.6} height={7.2} rx={2} fill="#FFD8B3" />
      <Path d="M14 16.2C14.9 15.4 16 15.3 17.8 15.7" stroke="#C93D3D" strokeWidth={1.1} opacity={0.5} strokeLinecap="round" />
    </Svg>
  );
}

function VinegarIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={11} y={7} width={10} height={18} rx={3.2} fill="#7D4A2A" />
      <Rect x={11} y={9} width={10} height={16} rx={3.2} fill="#A8673E" />
      <Rect x={12} y={5} width={8} height={4} rx={1.3} fill="#8C8C8C" />
      <Rect x={12.4} y={13.4} width={7.2} height={7} rx={2} fill="#F7E4CD" />
      <Path d="M14 16.1H18M14 17.8H17.2" stroke="#9F6B45" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={14.3} cy={11.9} r={1} fill="white" opacity={0.22} />
    </Svg>
  );
}

function OilIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={11} y={7} width={10} height={18} rx={3} fill="#D7B83A" />
      <Rect x={11} y={10} width={10} height={15} rx={3} fill="#F0D15D" />
      <Rect x={12.5} y={4.5} width={7} height={4} rx={1.5} fill={colors.greenDark} />
      <Path d="M14 13H18V18H14V13Z" fill="#FFE88E" opacity={0.8} />
      <Circle cx={14} cy={12} r={1.1} fill="white" opacity={0.25} />
    </Svg>
  );
}

function SugarIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={8} y={12} width={7} height={7} rx={1.5} fill="#DDE7F0" />
      <Rect x={8} y={11} width={7} height={7} rx={1.5} fill="#F3F8FC" />
      <Rect x={14} y={15} width={7} height={7} rx={1.5} fill="#D5E0EB" />
      <Rect x={14} y={14} width={7} height={7} rx={1.5} fill="#EEF5FB" />
      <Rect x={18} y={10} width={6} height={6} rx={1.4} fill="#DDE7F0" />
      <Rect x={18} y={9} width={6} height={6} rx={1.4} fill="#F3F8FC" />
    </Svg>
  );
}

function SaltIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={10} y={8} width={12} height={17} rx={4} fill={colors.greyDark} opacity={0.3} />
      <Rect x={10} y={9} width={12} height={16} rx={4} fill={colors.grey} />
      <Rect x={11} y={6} width={10} height={4} rx={1.5} fill="#8A8A8A" />
      <Circle cx={13} cy={8} r={0.7} fill="white" />
      <Circle cx={16} cy={8} r={0.7} fill="white" />
      <Circle cx={19} cy={8} r={0.7} fill="white" />
      <Path d="M13 16L19 16" stroke="#E8E8E8" strokeWidth={1.4} opacity={0.75} />
    </Svg>
  );
}

function SauceIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={11} y={6} width={10} height={20} rx={3.5} fill="#9C2E2E" />
      <Rect x={11} y={8} width={10} height={18} rx={3.5} fill="#C43E3E" />
      <Rect x={12} y={5} width={8} height={3.5} rx={1.2} fill="#7B7B7B" />
      <Rect x={12.2} y={13} width={7.6} height={7} rx={2} fill="#FFDFA6" />
      <Path d="M14 15.5C15 14.8 16.3 14.8 18 15.2" stroke="#C43E3E" strokeWidth={1.2} opacity={0.45} strokeLinecap="round" />
    </Svg>
  );
}

function CabbageIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={16} cy={17} r={9.8} fill="#54AF35" />
      <Circle cx={16} cy={17} r={7.8} fill="#78C95A" />
      <Path d="M16 9.5C14.1 11.2 13.1 13.5 13.1 16.4C13.1 19.2 14.2 21.6 16 23.2C17.8 21.6 18.9 19.2 18.9 16.4C18.9 13.5 17.9 11.2 16 9.5Z" fill="#92DA75" />
      <Path d="M10.8 16.5C12.6 17 14.3 18.1 16 19.7C17.7 18.1 19.4 17 21.2 16.5" stroke="#3E8F27" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={12.2} cy={13.2} r={1.1} fill="white" opacity={0.2} />
    </Svg>
  );
}

function PeaIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M6.8 18.3C7.2 13 11.1 9.2 16.1 9.2C21.3 9.2 25.3 13.4 25.4 18.7C21.5 22 16.2 23.3 9.7 22.5C7.7 22.2 6.7 20.5 6.8 18.3Z" fill="#4BAE2A" />
      <Path d="M8.8 18.2C9.1 14.6 11.8 12 15.4 12C19.2 12 22.1 14.9 22.2 18.6C19.4 20.8 15.5 21.7 10.8 21.1C9.4 20.9 8.7 19.8 8.8 18.2Z" fill="#7BD55A" />
      <Circle cx={11.5} cy={17.4} r={1.6} fill="#C5F2A9" />
      <Circle cx={15.7} cy={17.3} r={1.6} fill="#C5F2A9" />
      <Circle cx={19.6} cy={17.2} r={1.6} fill="#C5F2A9" />
      <Path d="M8.1 14C8.7 11.9 10.2 10.2 12.4 9.3" stroke={colors.greenDark} strokeWidth={1.3} strokeLinecap="round" />
    </Svg>
  );
}

function BaconIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M7 10C10.1 7.7 13.7 7.3 17.6 8.8C20.8 10 23.5 9.6 25.6 8.1V12.6C23.1 14.3 20.3 14.7 17.1 13.4C13.7 12.1 10.5 12.4 7 14.9V10Z" fill="#C83D3D" />
      <Path d="M7 16.6C10.1 14.3 13.7 13.9 17.6 15.4C20.8 16.6 23.5 16.2 25.6 14.7V19.2C23.1 20.9 20.3 21.3 17.1 20C13.7 18.7 10.5 19 7 21.5V16.6Z" fill="#D95A5A" />
      <Path d="M7 12.3C10.4 10.1 13.6 9.9 17.4 11.2C20.8 12.4 23.1 12.1 25.6 10.6" stroke="#F7BFA5" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M7 18.8C10.4 16.6 13.6 16.4 17.4 17.7C20.8 18.9 23.1 18.6 25.6 17.1" stroke="#F8CCB4" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

function SausageIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Ellipse cx={16} cy={16} rx={9.8} ry={6.4} fill="#A34B39" />
      <Ellipse cx={16} cy={16} rx={8.1} ry={5.1} fill="#C7634A" />
      <Path d="M6.2 16L4.7 14.8M6.2 16L4.7 17.2M25.8 16L27.3 14.8M25.8 16L27.3 17.2" stroke="#8F3C2D" strokeWidth={1.2} strokeLinecap="round" />
      <Path d="M11 14.5C12.7 13.5 15.3 13.4 17.9 14.4" stroke="#DF8A72" strokeWidth={1.1} strokeLinecap="round" />
      <Circle cx={11.2} cy={16.8} r={0.8} fill="white" opacity={0.2} />
    </Svg>
  );
}

function ScallopIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M8 19.2C8 13.5 11.6 9.5 16 9.5C20.4 9.5 24 13.5 24 19.2C21.8 22.9 19 24.7 16 24.7C13 24.7 10.2 22.9 8 19.2Z" fill="#E37A57" />
      <Path d="M10 19C10 14.8 12.5 12 16 12C19.5 12 22 14.8 22 19C20.3 21.8 18.2 23.1 16 23.1C13.8 23.1 11.7 21.8 10 19Z" fill="#F29A78" />
      <Path d="M12 14.4V21.2M14 13.7V22.1M16 13.4V22.4M18 13.7V22.1M20 14.4V21.2" stroke="#CC6848" strokeWidth={1.1} strokeLinecap="round" />
      <Circle cx={12.3} cy={15.3} r={0.8} fill="white" opacity={0.25} />
    </Svg>
  );
}

function SquidIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path d="M16 7.8C11.9 7.8 9 11 9 15.3C9 19.4 11.8 22.4 16 22.4C20.2 22.4 23 19.4 23 15.3C23 11 20.1 7.8 16 7.8Z" fill="#C667A9" />
      <Path d="M16 10C13.3 10 11.5 12.2 11.5 15.1C11.5 17.9 13.3 19.9 16 19.9C18.7 19.9 20.5 17.9 20.5 15.1C20.5 12.2 18.7 10 16 10Z" fill="#DB8BC5" />
      <Path d="M11.8 21.5C11.8 24 10.5 25.8 8.8 27M14.4 21.8C14.3 24.1 13.3 26 12.3 27.1M17 21.8C17 24.2 17.8 26.2 18.8 27.2M19.6 21.6C20 24.1 21.5 25.8 23.2 27" stroke="#B45595" strokeWidth={1.3} strokeLinecap="round" />
      <Circle cx={14} cy={14.4} r={0.9} fill="white" opacity={0.25} />
    </Svg>
  );
}

function PeanutButterIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={9.6} y={9.2} width={12.8} height={15.8} rx={3.5} fill="#8F5736" />
      <Rect x={9.6} y={11} width={12.8} height={14} rx={3.5} fill="#B97848" />
      <Rect x={10.6} y={7} width={10.8} height={3.8} rx={1.2} fill="#8A8A8A" />
      <Rect x={11.4} y={14} width={9.2} height={6.8} rx={1.8} fill="#E2B07D" />
      <Path d="M13 16.8C14.4 15.8 15.9 15.8 18.2 16.2" stroke="#9A633D" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={12.7} cy={12.7} r={0.9} fill="white" opacity={0.22} />
    </Svg>
  );
}

function HoneyIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={9.5} y={9} width={13} height={15.5} rx={3.7} fill="#C38A10" />
      <Rect x={9.5} y={10.8} width={13} height={13.7} rx={3.7} fill="#E2A81C" />
      <Rect x={10.8} y={6.8} width={10.4} height={3.4} rx={1.2} fill="#8A8A8A" />
      <Path d="M16 13.4C17.7 15.2 18.4 16.4 18.4 17.7C18.4 19.1 17.3 20.2 16 20.2C14.7 20.2 13.6 19.1 13.6 17.7C13.6 16.4 14.4 15.2 16 13.4Z" fill="#FFD46D" />
      <Path d="M12.5 14.6H19.4M12.5 16.8H19.4" stroke="#F3C34E" strokeWidth={1.1} strokeLinecap="round" />
    </Svg>
  );
}

function SoyIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={11} y={7} width={10} height={18.5} rx={3.3} fill="#3E2F2A" />
      <Rect x={11} y={9.2} width={10} height={16.3} rx={3.3} fill="#5A4337" />
      <Rect x={12.1} y={5.2} width={7.8} height={3.8} rx={1.2} fill="#7F7F7F" />
      <Rect x={12.4} y={13.4} width={7.2} height={7} rx={1.9} fill="#EFE1CC" />
      <Path d="M13.8 16.2H18.2M13.8 18H17.3" stroke="#8D6A55" strokeWidth={1.1} strokeLinecap="round" />
      <Circle cx={13.9} cy={12.1} r={0.8} fill="white" opacity={0.2} />
    </Svg>
  );
}

function JamIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={9.4} y={9.3} width={13.2} height={15.7} rx={3.8} fill="#8D2E4C" />
      <Rect x={9.4} y={11} width={13.2} height={14} rx={3.8} fill="#B64568" />
      <Rect x={10.5} y={7} width={11} height={3.8} rx={1.3} fill="#9A9A9A" />
      <Rect x={11.3} y={13.8} width={9.4} height={7} rx={1.8} fill="#F6D8E3" />
      <Path d="M13.3 16.4C14.7 15.6 16 15.6 18 15.9" stroke="#C96B88" strokeWidth={1.1} strokeLinecap="round" />
      <Circle cx={12.8} cy={12.5} r={0.9} fill="white" opacity={0.24} />
    </Svg>
  );
}

function OtherIcon({ size }: IngredientSvgIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect x={6} y={10} width={20} height={16} rx={4} fill={colors.greyDark} opacity={0.4} />
      <Rect x={6} y={8} width={20} height={16} rx={4} fill={colors.grey} />
      <Path d="M10 8V6C10 4.9 10.9 4 12 4H20C21.1 4 22 4.9 22 6V8" stroke={colors.greyDark} strokeWidth={2} strokeLinecap="round" />
      <Path d="M11 16H21" stroke={colors.greyDark} strokeWidth={1.5} opacity={0.6} />
      <Circle cx={13} cy={13} r={1.2} fill="white" opacity={0.35} />
    </Svg>
  );
}

export const HANDCRAFTED_INGREDIENT_ICON_RENDERERS: Record<
  HandcraftedIngredientIconKey,
  IconRenderer
> = {
  tomato: TomatoIcon,
  onion: OnionIcon,
  garlic: GarlicIcon,
  potato: PotatoIcon,
  carrot: CarrotIcon,
  broccoli: BroccoliIcon,
  mushroom: MushroomIcon,
  ginger: GingerIcon,
  eggplant: EggplantIcon,
  chili: ChiliIcon,
  radish: RadishIcon,
  beet: BeetIcon,
  artichoke: ArtichokeIcon,
  cucumber: CucumberIcon,
  cauliflower: CauliflowerIcon,
  zucchini: ZucchiniIcon,
  asparagus: AsparagusIcon,
  celery: CeleryIcon,
  cabbage: CabbageIcon,
  pea: PeaIcon,
  corn: CornIcon,
  avocado: AvocadoIcon,
  coconut: CoconutIcon,
  pumpkin: PumpkinIcon,
  olive: OliveIcon,
  grape: GrapeIcon,
  lemon: LemonIcon,
  pepper: PepperIcon,
  leafy: LeafyIcon,
  herb: HerbIcon,
  spice: SpiceIcon,
  vanilla: VanillaIcon,
  apple: AppleIcon,
  banana: BananaIcon,
  berry: BerryIcon,
  pineapple: PineappleIcon,
  mango: MangoIcon,
  pear: PearIcon,
  peach: PeachIcon,
  cherry: CherryIcon,
  date: DateFruitIcon,
  watermelon: WatermelonIcon,
  kiwi: KiwiIcon,
  juice: JuiceIcon,
  egg: EggIcon,
  cream: CreamIcon,
  milk: MilkIcon,
  cheese: CheeseIcon,
  butter: ButterIcon,
  yogurt: YogurtIcon,
  duck: DuckIcon,
  turkey: TurkeyIcon,
  chicken: ChickenIcon,
  beef: BeefIcon,
  pork: PorkIcon,
  bacon: BaconIcon,
  sausage: SausageIcon,
  lamb: LambIcon,
  cod: CodIcon,
  salmon: SalmonIcon,
  tuna: TunaIcon,
  fish: FishIcon,
  shrimp: ShrimpIcon,
  scallop: ScallopIcon,
  squid: SquidIcon,
  crab: CrabIcon,
  clam: ClamIcon,
  lobster: LobsterIcon,
  octopus: OctopusIcon,
  edamame: EdamameIcon,
  tofu: TofuIcon,
  quinoa: QuinoaIcon,
  barley: BarleyIcon,
  lentil: LentilIcon,
  chickpea: ChickpeaIcon,
  rice: RiceIcon,
  oat: OatIcon,
  pasta: PastaIcon,
  noodle: NoodleIcon,
  bread: BreadIcon,
  flour: FlourIcon,
  bean: BeanIcon,
  nut: NutIcon,
  peanutbutter: PeanutButterIcon,
  chocolate: ChocolateIcon,
  gelatin: GelatinIcon,
  bakingsoda: BakingSodaIcon,
  bakingpowder: BakingPowderIcon,
  syrup: SyrupIcon,
  honey: HoneyIcon,
  water: WaterIcon,
  ice: IceIcon,
  wine: WineIcon,
  beer: BeerIcon,
  coffee: CoffeeIcon,
  tea: TeaIcon,
  yeast: YeastIcon,
  broth: BrothIcon,
  seaweed: SeaweedIcon,
  mayonnaise: MayonnaiseIcon,
  mustard: MustardIcon,
  ketchup: KetchupIcon,
  vinegar: VinegarIcon,
  oil: OilIcon,
  sugar: SugarIcon,
  salt: SaltIcon,
  sauce: SauceIcon,
  soy: SoyIcon,
  jam: JamIcon,
  other: OtherIcon,
};
