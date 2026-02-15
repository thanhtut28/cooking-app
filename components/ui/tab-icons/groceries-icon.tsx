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

const ACTIVE_FILL = '#FFC800';
const ACTIVE_SHADOW = '#DDA800';
const ACTIVE_HIGHLIGHT = '#FFE060';
const ACTIVE_CARROT = '#FF6B35';
const ACTIVE_LEAVES = '#58CC02';
const INACTIVE_FILL = '#FFE066';
const INACTIVE_SHADOW = '#E8C840';
const INACTIVE_HIGHLIGHT = '#FFF0A0';
const INACTIVE_CARROT = '#FF9F68';
const INACTIVE_LEAVES = '#8EDD5A';

export function GroceriesIcon({ size, focused }: TabIconProps) {
  const scale = useSharedValue(focused ? 1 : 0.92);
  const leafRotation = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0.92, {
      damping: 12,
      stiffness: 150,
    });

    if (focused) {
      leafRotation.value = withRepeat(
        withSequence(
          withTiming(8, { duration: 600, easing: Easing.inOut(Easing.ease) }),
          withTiming(-8, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    } else {
      leafRotation.value = withTiming(0, { duration: 200 });
    }
  }, [focused, scale, leafRotation]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const leafProps = useAnimatedProps(() => ({
    rotation: leafRotation.value,
  }));

  const fill = focused ? ACTIVE_FILL : INACTIVE_FILL;
  const shadow = focused ? ACTIVE_SHADOW : INACTIVE_SHADOW;
  const highlight = focused ? ACTIVE_HIGHLIGHT : INACTIVE_HIGHLIGHT;
  const foldColor = focused ? '#DDA800' : '#E8C840';
  const carrot = focused ? ACTIVE_CARROT : INACTIVE_CARROT;
  const carrotShadow = focused ? '#D84A15' : '#E07840';
  const leaves = focused ? ACTIVE_LEAVES : INACTIVE_LEAVES;

  return (
    <Animated.View style={containerStyle}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        {/* Bag body shadow */}
        <G transform="translate(0,3)">
          <Path
            d="M7 12L8 10H24L25 12V27C25 28.1 24.1 29 23 29H9C7.9 29 7 28.1 7 27V12Z"
            fill={shadow}
          />
        </G>
        {/* Bag body */}
        <Path
          d="M7 12L8 10H24L25 12V27C25 28.1 24.1 29 23 29H9C7.9 29 7 28.1 7 27V12Z"
          fill={fill}
        />

        {/* Bag fold */}
        <Rect x={7} y={10} width={18} height={4} rx={2} fill={foldColor} />

        {/* Highlight */}
        <Rect x={9} y={15} width={3.5} height={10} rx={1.75} fill={highlight} opacity={0.5} />

        {/* Carrot shadow */}
        <G transform="translate(0,2)">
          <Path
            d="M17 11L15.5 2.5C15.5 2 16 1.5 16.5 1.5H19.5C20 1.5 20.5 2 20.5 2.5L19 11"
            fill={carrotShadow}
          />
        </G>
        {/* Carrot */}
        <Path
          d="M17 11L15.5 2.5C15.5 2 16 1.5 16.5 1.5H19.5C20 1.5 20.5 2 20.5 2.5L19 11"
          fill={carrot}
        />

        {/* Carrot leaves */}
        <AnimatedG animatedProps={leafProps} originX={18} originY={2.5}>
          <Path d="M15.5 1.5C15.5 1.5 16 0 17 0C17.5 0 17.8 0.5 18 1.2" fill={leaves} />
          <Path d="M20.5 1.5C20.5 1.5 20 0 19 0C18.5 0 18.2 0.5 18 1.2" fill={leaves} />
        </AnimatedG>
      </Svg>
    </Animated.View>
  );
}
