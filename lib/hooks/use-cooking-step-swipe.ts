import * as Haptics from "expo-haptics";
import { useCallback, useMemo } from "react";
import { Platform } from "react-native";
import { Gesture, type GestureType } from "react-native-gesture-handler";
import {
   runOnJS,
   useSharedValue,
   withSpring,
   withTiming,
   type SharedValue,
} from "react-native-reanimated";

const SWIPE_THRESHOLD = 80;
const SWIPE_EXIT_DISTANCE = 300;
const SWIPE_SPRING_CONFIG = { damping: 20, stiffness: 200, mass: 0.8 } as const;

interface UseCookingStepSwipeParams {
   isFirstStep: boolean;
   isLastStep: boolean;
   canGoNext: boolean;
   onGoNext: () => void;
   onGoPrevious: () => void;
}

interface UseCookingStepSwipeResult {
   contentSwipeGesture: GestureType;
   swipeOffsetX: SharedValue<number>;
   triggerNavigationHaptic: () => void;
}

export function useCookingStepSwipe({
   isFirstStep,
   isLastStep,
   canGoNext,
   onGoNext,
   onGoPrevious,
}: UseCookingStepSwipeParams): UseCookingStepSwipeResult {
   const swipeOffsetX = useSharedValue(0);

   const triggerNavigationHaptic = useCallback(() => {
      if (Platform.OS !== "web") {
         void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
   }, []);

   const handleGoNext = useCallback(() => {
      triggerNavigationHaptic();
      onGoNext();
   }, [onGoNext, triggerNavigationHaptic]);

   const handleGoPrevious = useCallback(() => {
      triggerNavigationHaptic();
      onGoPrevious();
   }, [onGoPrevious, triggerNavigationHaptic]);

   const contentSwipeGesture = useMemo(() => {
      return Gesture.Pan()
         .activeOffsetX([-20, 20])
         .failOffsetY([-12, 12])
         .onUpdate(event => {
            const atLeftBoundary = isFirstStep && event.translationX > 0;
            const atRightBoundary = isLastStep && event.translationX < 0;

            if (atLeftBoundary || atRightBoundary) {
               swipeOffsetX.value = event.translationX * 0.3;
            } else {
               swipeOffsetX.value = event.translationX;
            }
         })
         .onEnd(event => {
            if (event.translationX < -SWIPE_THRESHOLD && canGoNext) {
               swipeOffsetX.value = withTiming(-SWIPE_EXIT_DISTANCE, { duration: 150 }, finished => {
                  if (!finished) return;
                  runOnJS(handleGoNext)();
                  swipeOffsetX.value = 0;
               });
               return;
            }

            if (event.translationX > SWIPE_THRESHOLD && !isFirstStep) {
               swipeOffsetX.value = withTiming(SWIPE_EXIT_DISTANCE, { duration: 150 }, finished => {
                  if (!finished) return;
                  runOnJS(handleGoPrevious)();
                  swipeOffsetX.value = 0;
               });
               return;
            }

            swipeOffsetX.value = withSpring(0, SWIPE_SPRING_CONFIG);
         });
   }, [canGoNext, handleGoNext, handleGoPrevious, isFirstStep, isLastStep, swipeOffsetX]);

   return {
      contentSwipeGesture,
      swipeOffsetX,
      triggerNavigationHaptic,
   };
}
