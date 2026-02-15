import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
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

const ACTIVE_FILL = '#58CC02';
const ACTIVE_SHADOW = '#3EA000';
const ACTIVE_HIGHLIGHT = '#8ADD40';
const ACTIVE_SPINE = '#3EA000';
const ACTIVE_PAGES = '#FFFFFF';
const ACTIVE_RIBBON = '#FF4B4B';
const INACTIVE_FILL = '#8EDD5A';
const INACTIVE_SHADOW = '#6BBF38';
const INACTIVE_HIGHLIGHT = '#B0EE80';
const INACTIVE_SPINE = '#6BBF38';
const INACTIVE_PAGES = '#FFFFFF';
const INACTIVE_RIBBON = '#FF8A8A';

export function CookbookIcon({ size, focused }: TabIconProps) {
  const scale = useSharedValue(focused ? 1 : 0.92);
  const rotation = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0.92, {
      damping: 12,
      stiffness: 150,
    });

    if (focused) {
      rotation.value = withRepeat(
        withSequence(
          withTiming(2, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(-2, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    } else {
      rotation.value = withTiming(0, { duration: 200 });
    }
  }, [focused, scale, rotation]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotateZ: `${rotation.value}deg` },
    ],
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
