import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
   FadeIn,
   FadeOut,
   useAnimatedStyle,
   useSharedValue,
   withDelay,
   withRepeat,
   withSequence,
   withTiming,
} from "react-native-reanimated";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface LoadingSpinnerProps {
   messages: string[];
   interval?: number;
}

function Dot({ delay }: { delay: number }) {
   const scale = useSharedValue(0.6);

   useEffect(() => {
      scale.value = withDelay(
         delay,
         withRepeat(
            withSequence(withTiming(1.2, { duration: 400 }), withTiming(0.6, { duration: 400 })),
            -1,
            true,
         ),
      );
   }, [delay, scale]);

   const style = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
   }));

   return <Animated.View style={[styles.dot, style]} />;
}

export function LoadingSpinner({ messages, interval = 2500 }: LoadingSpinnerProps) {
   const [messageIndex, setMessageIndex] = useState(0);

   useEffect(() => {
      if (messages.length <= 1) return;
      const timer = setInterval(() => {
         setMessageIndex(prev => (prev + 1) % messages.length);
      }, interval);
      return () => clearInterval(timer);
   }, [messages, interval]);

   return (
      <View style={styles.container}>
         <View style={styles.dots}>
            <Dot delay={0} />
            <Dot delay={150} />
            <Dot delay={300} />
         </View>
         <Animated.Text
            key={messageIndex}
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(200)}
            style={styles.message}
         >
            {messages[messageIndex]}
         </Animated.Text>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      alignItems: "center",
      gap: spacing.lg,
      paddingVertical: spacing.xxl,
   },
   dots: {
      flexDirection: "row",
      gap: spacing.sm,
   },
   dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.coral,
   },
   message: {
      ...typography.bodyBold,
      color: colors.textSecondary,
   },
});
