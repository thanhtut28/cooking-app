import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Rect, G } from 'react-native-svg';

interface TabIconProps {
  color: string;
  size: number;
  focused: boolean;
}

const ACTIVE_FILL = '#FF7F6B';
const ACTIVE_SHADOW = '#D45A48';
const ACTIVE_HIGHLIGHT = '#FFB0A0';
const ACTIVE_SPINE = '#D45A48';
const ACTIVE_PAGES = '#FFFFFF';
const ACTIVE_RIBBON = '#FFC800';
const INACTIVE_FILL = '#FFB09F';
const INACTIVE_SHADOW = '#E08878';
const INACTIVE_HIGHLIGHT = '#FFD0C0';
const INACTIVE_SPINE = '#E08878';
const INACTIVE_PAGES = '#FFFFFF';
const INACTIVE_RIBBON = '#FFE066';

export function CookbookIcon({ size, focused }: TabIconProps) {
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
  const spine = focused ? ACTIVE_SPINE : INACTIVE_SPINE;
  const pages = focused ? ACTIVE_PAGES : INACTIVE_PAGES;
  const ribbon = focused ? ACTIVE_RIBBON : INACTIVE_RIBBON;

  return (
    <Animated.View style={containerStyle}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        {/* Cover shadow */}
        <G transform="translate(0,3)">
          <Rect x={6} y={3} width={21} height={26} rx={5} fill={shadow} />
        </G>
        {/* Book cover */}
        <Rect x={6} y={3} width={21} height={26} rx={5} fill={fill} />

        {/* Spine shadow */}
        <G transform="translate(0,3)">
          <Rect x={6} y={3} width={4} height={26} rx={2} fill={shadow} />
        </G>
        {/* Spine */}
        <Rect x={6} y={3} width={4} height={26} rx={2} fill={spine} />

        {/* Pages inset */}
        <Rect x={11} y={6} width={14} height={20} rx={3} fill={pages} />

        {/* Page lines */}
        <Rect x={13} y={11} width={10} height={2} rx={1} fill={fill} opacity={0.3} />
        <Rect x={13} y={15.5} width={8} height={2} rx={1} fill={fill} opacity={0.3} />
        <Rect x={13} y={20} width={9} height={2} rx={1} fill={fill} opacity={0.3} />

        {/* Cover highlight */}
        <Rect x={11.5} y={5} width={6} height={3} rx={1.5} fill={highlight} opacity={0.6} />

        {/* Ribbon bookmark */}
        <Path d="M22 3V13L24 11L26 13V3" fill={ribbon} />
      </Svg>
    </Animated.View>
  );
}
