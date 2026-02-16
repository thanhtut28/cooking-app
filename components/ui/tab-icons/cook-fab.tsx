import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Rect, Path, G } from 'react-native-svg';

interface TabIconProps {
  color: string;
  size: number;
  focused: boolean;
}

// Cartoonish steel
const ACTIVE_RIM = '#D0D8E4';
const ACTIVE_BOWL = '#B0BCC8';
const ACTIVE_SHADOW = '#7888A0';
const ACTIVE_INNER = '#98A8B8';
const ACTIVE_HIGHLIGHT = '#E8EEF4';
const ACTIVE_HANDLE = '#8B6B4A';
const INACTIVE_RIM = '#C8C8C8';
const INACTIVE_BOWL = '#B0B0B0';
const INACTIVE_SHADOW = '#8A8A8A';
const INACTIVE_INNER = '#A0A0A0';
const INACTIVE_HIGHLIGHT = '#D8D8D8';
const INACTIVE_HANDLE = '#999999';

// Food (active)
const EGG_WHITE = '#FFFFFF';
const EGG_YOLK = '#FFC800';
const BROCCOLI = '#58CC02';
const BROCCOLI_LIGHT = '#8ADD40';
const CARROT = '#FF6B35';

// Food (inactive)
const EGG_WHITE_INACTIVE = '#E0E0E0';
const EGG_YOLK_INACTIVE = '#C0C0C0';
const BROCCOLI_INACTIVE = '#A8A8A8';
const BROCCOLI_LIGHT_INACTIVE = '#B8B8B8';
const CARROT_INACTIVE = '#B0B0B0';

export function CookIcon({ size, focused }: TabIconProps) {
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

  const rim = focused ? ACTIVE_RIM : INACTIVE_RIM;
  const bowl = focused ? ACTIVE_BOWL : INACTIVE_BOWL;
  const shadow = focused ? ACTIVE_SHADOW : INACTIVE_SHADOW;
  const inner = focused ? ACTIVE_INNER : INACTIVE_INNER;
  const highlight = focused ? ACTIVE_HIGHLIGHT : INACTIVE_HIGHLIGHT;
  const handle = focused ? ACTIVE_HANDLE : INACTIVE_HANDLE;

  return (
    <Animated.View style={containerStyle}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        {/* Steam */}
        <Path
          d="M11 8C11.5 6 10.5 4 11 2"
          stroke={rim}
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="none"
          opacity={focused ? 0.7 : 0.4}
        />
        <Path
          d="M20 7C19.5 5 20.5 3 20 1"
          stroke={rim}
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="none"
          opacity={focused ? 0.7 : 0.4}
        />

        {/* Handle shadow */}
        <G transform="translate(0,3)">
          <Rect
            x={25}
            y={11.5}
            width={5.5}
            height={3.5}
            rx={1.75}
            fill={shadow}
            transform="rotate(-8 28 13)"
          />
        </G>
        {/* Handle */}
        <Rect
          x={25}
          y={11.5}
          width={5.5}
          height={3.5}
          rx={1.75}
          fill={handle}
          transform="rotate(-8 28 13)"
        />

        {/* Wok shadow */}
        <G transform="translate(0,3)">
          <Path
            d="M3 14C3 23 9 28 16 28C23 28 29 23 29 14Z"
            fill={shadow}
          />
          <Ellipse cx={16} cy={14} rx={13} ry={5} fill={shadow} />
        </G>

        {/* Bowl exterior */}
        <Path
          d="M3 14C3 23 9 28 16 28C23 28 29 23 29 14Z"
          fill={bowl}
        />

        {/* Rim */}
        <Ellipse cx={16} cy={14} rx={13} ry={5} fill={rim} />

        {/* Inner cooking surface */}
        <Ellipse cx={16} cy={14.5} rx={10.5} ry={3.8} fill={inner} />

        {/* Rim highlight */}
        <Path
          d="M6 12Q11 9 16 9Q21 9 26 12"
          stroke={highlight}
          strokeWidth={1.5}
          strokeLinecap="round"
          fill="none"
          opacity={0.6}
        />

        {/* Egg white */}
        <Circle cx={12} cy={15} r={2.8} fill={focused ? EGG_WHITE : EGG_WHITE_INACTIVE} />
        {/* Egg yolk */}
        <Circle cx={12} cy={15} r={1.3} fill={focused ? EGG_YOLK : EGG_YOLK_INACTIVE} />

        {/* Broccoli cluster */}
        <Circle cx={20} cy={13.5} r={1.8} fill={focused ? BROCCOLI : BROCCOLI_INACTIVE} />
        <Circle cx={18.5} cy={13} r={1.1} fill={focused ? BROCCOLI_LIGHT : BROCCOLI_LIGHT_INACTIVE} />

        {/* Carrot slice */}
        <Circle cx={17} cy={17} r={1.3} fill={focused ? CARROT : CARROT_INACTIVE} />
      </Svg>
    </Animated.View>
  );
}
