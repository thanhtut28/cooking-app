import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Rect, G } from 'react-native-svg';

const AnimatedG = Animated.createAnimatedComponent(G);

interface TabIconProps {
  color: string;
  size: number;
  focused: boolean;
}

const ACTIVE_FILL = '#FF4B4B';
const ACTIVE_SHADOW = '#CC2222';
const ACTIVE_HIGHLIGHT = '#FF8080';
const INACTIVE_FILL = '#FF9090';
const INACTIVE_SHADOW = '#E06868';
const INACTIVE_HIGHLIGHT = '#FFB8B8';

export function HomeIcon({ size, focused }: TabIconProps) {
  const scale = useSharedValue(focused ? 1 : 0.92);
  const steamX = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0.92, {
      damping: 12,
      stiffness: 150,
    });

    if (focused) {
      steamX.value = withRepeat(
        withSequence(
          withTiming(1.5, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(-1.5, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    } else {
      steamX.value = withTiming(0, { duration: 200 });
    }
  }, [focused, scale, steamX]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const steamProps = useAnimatedProps(() => ({
    x: steamX.value,
  }));

  const fill = focused ? ACTIVE_FILL : INACTIVE_FILL;
  const shadow = focused ? ACTIVE_SHADOW : INACTIVE_SHADOW;
  const highlight = focused ? ACTIVE_HIGHLIGHT : INACTIVE_HIGHLIGHT;

  return (
    <Animated.View style={containerStyle}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        {/* Steam */}
        <AnimatedG animatedProps={steamProps}>
          <Path
            d="M12 9C12.5 7.5 11.5 6 12 4.5"
            stroke={fill}
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
            opacity={focused ? 0.7 : 0.4}
          />
          <Path
            d="M20 9C19.5 7.5 20.5 6 20 4.5"
            stroke={fill}
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
            opacity={focused ? 0.7 : 0.4}
          />
        </AnimatedG>

        {/* Lid knob shadow */}
        <G transform="translate(0,3)">
          <Path
            d="M14 10C14 8.9 14.9 8 16 8C17.1 8 18 8.9 18 10"
            fill={shadow}
          />
        </G>
        {/* Lid knob */}
        <Path
          d="M14 10C14 8.9 14.9 8 16 8C17.1 8 18 8.9 18 10"
          fill={fill}
        />

        {/* Lid shadow */}
        <G transform="translate(0,3)">
          <Rect x={5} y={10} width={22} height={3.5} rx={3} fill={shadow} />
        </G>
        {/* Lid */}
        <Rect x={5} y={10} width={22} height={3.5} rx={3} fill={fill} />

        {/* Pot body shadow */}
        <G transform="translate(0,3)">
          <Path
            d="M6 14H26V23C26 25.76 23.76 28 21 28H11C8.24 28 6 25.76 6 23V14Z"
            fill={shadow}
          />
        </G>
        {/* Pot body */}
        <Path
          d="M6 14H26V23C26 25.76 23.76 28 21 28H11C8.24 28 6 25.76 6 23V14Z"
          fill={fill}
        />

        {/* Highlight */}
        <Rect x={8} y={15} width={7} height={3} rx={1.5} fill={highlight} opacity={0.6} />

        {/* Left handle shadow */}
        <G transform="translate(0,3)">
          <Rect x={2} y={18} width={4} height={3} rx={1.5} fill={shadow} />
        </G>
        <Rect x={2} y={17} width={4} height={3} rx={1.5} fill={fill} />

        {/* Right handle shadow */}
        <G transform="translate(0,3)">
          <Rect x={26} y={18} width={4} height={3} rx={1.5} fill={shadow} />
        </G>
        <Rect x={26} y={17} width={4} height={3} rx={1.5} fill={fill} />
      </Svg>
    </Animated.View>
  );
}
