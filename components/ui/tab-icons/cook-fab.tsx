import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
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
import Svg, { Circle, Ellipse, Rect, Path, G } from 'react-native-svg';

const AnimatedG = Animated.createAnimatedComponent(G);

interface TabIconProps {
  color: string;
  size: number;
  focused: boolean;
}

const OUTLINE = '#5C3A1E';
const WOK_BODY = '#E8E4E0';
const WOK_INNER = '#D5CEC5';
const HANDLE = '#C4895A';
const EGG_WHITE = '#FFFFFF';
const EGG_YOLK = '#FFD600';
const BROCCOLI = '#58CC02';
const BROCCOLI_LIGHT = '#78E822';
const CARROT = '#FF6B35';

export function CookIcon({ focused }: TabIconProps) {
  const scale = useSharedValue(focused ? 1 : 0.92);
  const steamX = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0.92, {
      damping: 12,
      stiffness: 150,
    });

    steamX.value = withRepeat(
      withSequence(
        withTiming(1.5, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(-1.5, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, [focused, scale, steamX]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const steamProps = useAnimatedProps(() => ({
    x: steamX.value,
  }));

  return (
    <Animated.View style={containerStyle}>
      <View style={styles.circle}>
        <Svg width={30} height={30} viewBox="0 0 32 32">
          {/* Handle (behind wok) */}
          <Rect
            x={22}
            y={15}
            width={8}
            height={4.5}
            rx={2.2}
            fill={HANDLE}
            stroke={OUTLINE}
            strokeWidth={2.5}
          />

          {/* Wok body */}
          <Ellipse
            cx={14}
            cy={17.5}
            rx={10.5}
            ry={7.5}
            fill={WOK_BODY}
            stroke={OUTLINE}
            strokeWidth={2.5}
          />

          {/* Wok inner cooking surface */}
          <Ellipse cx={14} cy={18} rx={8} ry={5.2} fill={WOK_INNER} />

          {/* Rim highlight */}
          <Path
            d="M6 14.5Q10 11.5 14 11.5Q18 11.5 22 14.5"
            stroke="#F5F2EF"
            strokeWidth={1.5}
            strokeLinecap="round"
            fill="none"
          />

          {/* Egg white */}
          <Circle
            cx={10.5}
            cy={18}
            r={3}
            fill={EGG_WHITE}
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          {/* Egg yolk */}
          <Circle cx={10.5} cy={18} r={1.5} fill={EGG_YOLK} />

          {/* Broccoli cluster */}
          <Circle
            cx={18.5}
            cy={16}
            r={2.2}
            fill={BROCCOLI}
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          <Circle cx={17} cy={15} r={1.3} fill={BROCCOLI_LIGHT} />

          {/* Carrot slice */}
          <Circle
            cx={16}
            cy={21}
            r={1.6}
            fill={CARROT}
            stroke={OUTLINE}
            strokeWidth={1.8}
          />

          {/* Steam */}
          <AnimatedG animatedProps={steamProps}>
            <Path
              d="M11 9C11.5 7 10.5 5 11 3"
              stroke="#FFFFFF"
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
              opacity={0.85}
            />
            <Path
              d="M17 8C16.5 6 17.5 4 17 2"
              stroke="#FFFFFF"
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
              opacity={0.85}
            />
          </AnimatedG>
        </Svg>
      </View>
    </Animated.View>
  );
}

const CIRCLE_SIZE = 54;
const SHADOW_SIZE = 6;

const styles = StyleSheet.create({
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: '#FF9600',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: SHADOW_SIZE,
    borderBottomColor: '#D47800',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 6,
  },
});
