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
import Svg, { Path, Circle, Ellipse, G } from 'react-native-svg';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

interface TabIconProps {
  color: string;
  size: number;
  focused: boolean;
}

const ACTIVE_FACE = '#CE82FF';
const ACTIVE_SHADOW = '#A855E0';
const ACTIVE_TOQUE = '#FFFFFF';
const ACTIVE_EAR_INNER = '#E8A8FF';
const ACTIVE_EYES = '#2B2B2B';
const INACTIVE_FACE = '#DDA8FF';
const INACTIVE_SHADOW = '#C080E8';
const INACTIVE_TOQUE = '#FFFFFF';
const INACTIVE_EAR_INNER = '#F0C8FF';
const INACTIVE_EYES = '#666666';

export function MyChefIcon({ size, focused }: TabIconProps) {
  const scale = useSharedValue(focused ? 1 : 0.92);
  const eyeRy = useSharedValue(1.8);

  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0.92, {
      damping: 12,
      stiffness: 150,
    });

    if (focused) {
      eyeRy.value = withRepeat(
        withSequence(
          withTiming(1.8, { duration: 3000, easing: Easing.linear }),
          withTiming(0.2, { duration: 80, easing: Easing.ease }),
          withTiming(1.8, { duration: 120, easing: Easing.ease }),
        ),
        -1,
        false,
      );
    } else {
      eyeRy.value = withTiming(1.8, { duration: 100 });
    }
  }, [focused, scale, eyeRy]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const leftEyeProps = useAnimatedProps(() => ({
    ry: eyeRy.value,
  }));

  const rightEyeProps = useAnimatedProps(() => ({
    ry: eyeRy.value,
  }));

  const face = focused ? ACTIVE_FACE : INACTIVE_FACE;
  const shadow = focused ? ACTIVE_SHADOW : INACTIVE_SHADOW;
  const toque = focused ? ACTIVE_TOQUE : INACTIVE_TOQUE;
  const earInner = focused ? ACTIVE_EAR_INNER : INACTIVE_EAR_INNER;
  const eyeColor = focused ? ACTIVE_EYES : INACTIVE_EYES;

  return (
    <Animated.View style={containerStyle}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        {/* Ears */}
        <Path d="M7 14L10 5L13 12" fill={face} />
        <Path d="M9 13L10.5 7.5L12 12" fill={earInner} />
        <Path d="M19 12L22 5L25 14" fill={face} />
        <Path d="M20 12L21.5 7.5L23 13" fill={earInner} />

        {/* Toque */}
        <Circle cx={16} cy={5} r={4.5} fill={toque} />
        <Circle cx={11.5} cy={7} r={3} fill={toque} />
        <Circle cx={20.5} cy={7} r={3} fill={toque} />
        <Path d="M9 9H23V12H9V9Z" fill={toque} />

        {/* Face shadow */}
        <G transform="translate(0,3)">
          <Path
            d="M8 14C8 10.5 11.5 9 16 9C20.5 9 24 10.5 24 14V22C24 26 20.5 28 16 28C11.5 28 8 26 8 22V14Z"
            fill={shadow}
          />
        </G>
        {/* Face */}
        <Path
          d="M8 14C8 10.5 11.5 9 16 9C20.5 9 24 10.5 24 14V22C24 26 20.5 28 16 28C11.5 28 8 26 8 22V14Z"
          fill={face}
        />

        {/* Eyes */}
        <AnimatedEllipse
          cx={12.5}
          cy={17}
          rx={1.8}
          fill={eyeColor}
          animatedProps={leftEyeProps}
        />
        <AnimatedEllipse
          cx={19.5}
          cy={17}
          rx={1.8}
          fill={eyeColor}
          animatedProps={rightEyeProps}
        />

        {/* Nose */}
        <Path d="M15 21L16 19.5L17 21Z" fill={eyeColor} />

        {/* Mouth */}
        <Path
          d="M14.5 23C14.5 23 15.3 24 16 24C16.7 24 17.5 23 17.5 23"
          stroke={eyeColor}
          strokeWidth={1.5}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}
