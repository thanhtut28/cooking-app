import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Rect, Circle, G, Line } from 'react-native-svg';

interface TabIconProps {
  color: string;
  size: number;
  focused: boolean;
}

const ACTIVE_FILL = '#FFC800';
const ACTIVE_SHADOW = '#DDA800';
const ACTIVE_HIGHLIGHT = '#FFE060';
const ACTIVE_HANDLE = '#DDA800';
const ACTIVE_WHEEL = '#A0A0A0';
const ACTIVE_WHEEL_HUB = '#777777';
const ACTIVE_BAGUETTE = '#F0C870';
const ACTIVE_LEAF = '#58CC02';

const INACTIVE_FILL = '#B0B0B0';
const INACTIVE_SHADOW = '#8A8A8A';
const INACTIVE_HIGHLIGHT = '#C8C8C8';
const INACTIVE_HANDLE = '#8A8A8A';
const INACTIVE_WHEEL = '#999999';
const INACTIVE_WHEEL_HUB = '#777777';
const INACTIVE_BAGUETTE = '#C0C0C0';
const INACTIVE_LEAF = '#A0A0A0';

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

  const fill = focused ? ACTIVE_FILL : INACTIVE_FILL;
  const shadow = focused ? ACTIVE_SHADOW : INACTIVE_SHADOW;
  const highlight = focused ? ACTIVE_HIGHLIGHT : INACTIVE_HIGHLIGHT;
  const handle = focused ? ACTIVE_HANDLE : INACTIVE_HANDLE;
  const wheel = focused ? ACTIVE_WHEEL : INACTIVE_WHEEL;
  const wheelHub = focused ? ACTIVE_WHEEL_HUB : INACTIVE_WHEEL_HUB;
  const baguette = focused ? ACTIVE_BAGUETTE : INACTIVE_BAGUETTE;
  const leaf = focused ? ACTIVE_LEAF : INACTIVE_LEAF;

  return (
    <Animated.View style={containerStyle}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        {/* Handle shadow */}
        <G transform="translate(0,3)">
          <Path
            d="M4 10Q4 6 8 6H10"
            stroke={shadow}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        </G>

        {/* Cart body shadow */}
        <G transform="translate(0,3)">
          <Path
            d="M7 13H27L25 24Q25 26 23 26H11Q9 26 9 24L7 13Z"
            fill={shadow}
          />
        </G>

        {/* Wheel shadows */}
        <G transform="translate(0,3)">
          <Circle cx={13} cy={28} r={2.2} fill={shadow} />
          <Circle cx={23} cy={28} r={2.2} fill={shadow} />
        </G>

        {/* Handle */}
        <Path
          d="M4 10Q4 6 8 6H10"
          stroke={handle}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />

        {/* Cart body */}
        <Path
          d="M7 13H27L25 24Q25 26 23 26H11Q9 26 9 24L7 13Z"
          fill={fill}
        />

        {/* Cart rim */}
        <Line
          x1={7}
          y1={13}
          x2={27}
          y2={13}
          stroke={shadow}
          strokeWidth={1.5}
        />

        {/* Cart grid lines */}
        <Line
          x1={8.5}
          y1={18}
          x2={26}
          y2={18}
          stroke={shadow}
          strokeWidth={1}
          opacity={0.4}
        />
        <Line
          x1={9.5}
          y1={22}
          x2={25.5}
          y2={22}
          stroke={shadow}
          strokeWidth={1}
          opacity={0.4}
        />

        {/* Body highlight */}
        <Rect x={9} y={14} width={2.5} height={9} rx={1.25} fill={highlight} opacity={0.5} />

        {/* Wheels */}
        <Circle cx={13} cy={28} r={2.2} fill={wheel} />
        <Circle cx={13} cy={28} r={1} fill={wheelHub} />
        <Circle cx={23} cy={28} r={2.2} fill={wheel} />
        <Circle cx={23} cy={28} r={1} fill={wheelHub} />

        {/* Baguette poking out top-right */}
        <Path
          d="M22 12L25 4"
          stroke={baguette}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />

        {/* Apple (small circle near top-left) */}
        <Circle cx={12} cy={10} r={2.2} fill={focused ? '#FF4B4B' : '#B0B0B0'} />
        {/* Apple leaf */}
        <Path
          d="M12 8L13.5 6.5"
          stroke={leaf}
          strokeWidth={1.5}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}
