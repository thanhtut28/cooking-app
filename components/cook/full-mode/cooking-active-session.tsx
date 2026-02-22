import { type ImageSource } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { memo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { GestureDetector, type GestureType } from "react-native-gesture-handler";
import type { SharedValue } from "react-native-reanimated";

import { CookingCelebration } from "@/components/cook/cooking-celebration";
import { CookingHeader } from "@/components/cook/cooking-header";
import { IngredientsBottomSheet } from "@/components/cook/ingredients-bottom-sheet";
import { MascotCoachView } from "@/components/cook/mascot-coach-view";
import { NarratorChatUI } from "@/components/cook/narrator-chat-ui";
import { StepTransitionReward } from "@/components/cook/step-transition-reward";
import type { StepChecklistItemState } from "@/components/cook/step-checklist";
import { WaveDetectionOverlay } from "@/components/cook/wave-detection-overlay";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import type { Doc } from "@/convex/_generated/dataModel";
import type { StepType } from "@/lib/gamification/progression";
import type { CurrentStepTiming } from "@/lib/hooks/use-cooking-timer";
import type { CookingMethod } from "@/lib/utils/infer-cooking-method";

interface CookingActiveSessionProps {
   insetsTop: number;
   insetsBottom: number;
   recipeTitle: string;
   servingsLabel: string;
   cookTimeMinutes: number;
   mascotSource: ImageSource | null;
   activeStepIndex: number;
   stepCount: number;
   accentColor: string;
   currentMethod: CookingMethod;
   currentMethodLabel: string;
   currentStepType: StepType;
   currentStepTiming: CurrentStepTiming;
   timerRemaining: number | null;
   currentInstruction: string;
   currentChecklistItems: StepChecklistItemState[];
   latestChecklistReward:
      | {
           itemId: string;
           xp: number;
           token: number;
           note?: string;
        }
      | null;
   flavorProgress: number;
   textureProgress: number;
   skillXpFeedback: string | null;
   currentSkillTip?: string;
   mascotReactionToken: number;
   canGoNext: boolean;
   isLastStep: boolean;
   waveDetectionEnabled: boolean;
   isIngredientsSheetOpen: boolean;
   showCelebration: boolean;
   sessionStepXpEarned: number;
   completionBonusXpEarned: number;
   contentSwipeGesture: GestureType;
   swipeOffsetX: SharedValue<number>;
   ingredients: Doc<"recipes">["ingredients"];
   ingredientQuantityLabels: string[];
   onClose: () => void;
   onToggleWaveDetection: () => void;
   onWaveDetected: () => void;
   onWaveDetectionDenied: () => void;
   onToggleTimer: () => void;
   onResetTimer: () => void;
   onChecklistItemToggle: (itemId: string) => void;
   onChecklistItemEdit: (itemId: string, nextText: string) => void;
   onChecklistItemDelete: (itemId: string) => void;
   onChecklistItemAdd: (text: string) => void;
   onNarratorNext: () => void;
   onNarratorFinishCooking: () => void;
   onToggleIngredients: () => void;
   onCloseIngredients: () => void;
   onCelebrationDone: () => void;
   stepTransitionVisible: boolean;
   stepTransitionHeadline: string;
   stepTransitionVariant?: "reward" | "minimal";
   stepTransitionFlavorDelta: number;
   stepTransitionTextureDelta: number;
   stepTransitionSkillLabel?: string | null;
   stepTransitionDishProgress: number;
   stepTransitionLevelLabel?: string;
   stepTransitionCountdown: number;
   onStepTransitionContinue: () => void;
}

function CookingActiveSessionComponent({
   insetsTop,
   insetsBottom,
   recipeTitle,
   servingsLabel,
   cookTimeMinutes,
   mascotSource,
   activeStepIndex,
   stepCount,
   accentColor,
   currentMethod,
   currentMethodLabel,
   currentStepType,
   currentStepTiming,
   timerRemaining,
   currentInstruction,
   currentChecklistItems,
   latestChecklistReward,
   flavorProgress,
   textureProgress,
   skillXpFeedback,
   currentSkillTip,
   mascotReactionToken,
   canGoNext,
   isLastStep,
   waveDetectionEnabled,
   isIngredientsSheetOpen,
   showCelebration,
   sessionStepXpEarned,
   completionBonusXpEarned,
   contentSwipeGesture,
   swipeOffsetX,
   ingredients,
   ingredientQuantityLabels,
   onClose,
   onToggleWaveDetection,
   onWaveDetected,
   onWaveDetectionDenied,
   onToggleTimer,
   onResetTimer,
   onChecklistItemToggle,
   onChecklistItemEdit,
   onChecklistItemDelete,
   onChecklistItemAdd,
   onNarratorNext,
   onNarratorFinishCooking,
   onToggleIngredients,
   onCloseIngredients,
   onCelebrationDone,
   stepTransitionVisible,
   stepTransitionHeadline,
   stepTransitionVariant,
   stepTransitionFlavorDelta,
   stepTransitionTextureDelta,
   stepTransitionSkillLabel,
   stepTransitionDishProgress,
   stepTransitionLevelLabel,
   stepTransitionCountdown,
   onStepTransitionContinue,
}: CookingActiveSessionProps) {
   return (
      <View style={styles.container}>
         <StatusBar style="light" backgroundColor={colors.primary} translucent />
         <WaveDetectionOverlay
            enabled={waveDetectionEnabled}
            onWaveDetected={onWaveDetected}
            canGoNext={canGoNext}
            onDenied={onWaveDetectionDenied}
         />

         <CookingHeader
            recipeTitle={recipeTitle}
            servingsLabel={servingsLabel}
            mascotSource={mascotSource}
            activeStepIndex={activeStepIndex}
            totalSteps={stepCount}
            accentColor={accentColor}
            onClose={onClose}
            waveDetectionEnabled={waveDetectionEnabled}
            onToggleWaveDetection={onToggleWaveDetection}
            paddingTop={insetsTop}
         />

         <GestureDetector gesture={contentSwipeGesture}>
            <View style={styles.content}>
               <View style={styles.warmBackground} />
               <ScrollView
                  style={styles.contentScroll}
                  contentContainerStyle={[
                     styles.contentScrollContainer,
                     { paddingBottom: insetsBottom + spacing.lg },
                  ]}
                  showsVerticalScrollIndicator={false}
               >
                  <MascotCoachView
                     key={activeStepIndex}
                     activeStepIndex={activeStepIndex}
                     stepsCount={stepCount}
                     accentColor={accentColor}
                     method={currentMethod}
                     methodLabel={currentMethodLabel}
                     stepType={currentStepType}
                     swipeOffsetX={swipeOffsetX}
                     stepTiming={currentStepTiming}
                     timerRemaining={timerRemaining}
                     checklistItems={currentChecklistItems}
                     latestChecklistReward={latestChecklistReward}
                     onToggleTimer={onToggleTimer}
                     onResetTimer={onResetTimer}
                     onChecklistItemToggle={onChecklistItemToggle}
                     onChecklistItemEdit={onChecklistItemEdit}
                     onChecklistItemDelete={onChecklistItemDelete}
                     onChecklistItemAdd={onChecklistItemAdd}
                  />
               </ScrollView>
            </View>
         </GestureDetector>

         <View style={[styles.narratorContainer, { paddingBottom: insetsBottom }]}>
            <NarratorChatUI
               badgeLabel={currentMethodLabel}
               instruction={currentInstruction}
               mascotSource={mascotSource}
               accentColor={accentColor}
               mascotReactionToken={mascotReactionToken}
               flavorProgress={flavorProgress}
               textureProgress={textureProgress}
               skillXpFeedback={skillXpFeedback}
               skillTip={currentSkillTip}
               isLastStep={isLastStep}
               canGoNext={canGoNext}
               onNext={onNarratorNext}
               onFinishCooking={onNarratorFinishCooking}
               onToggleIngredients={onToggleIngredients}
            />
         </View>

         <IngredientsBottomSheet
            visible={isIngredientsSheetOpen}
            onClose={onCloseIngredients}
            ingredients={ingredients}
            quantityLabels={ingredientQuantityLabels}
         />

         {showCelebration ? (
            <CookingCelebration
               recipeName={recipeTitle}
               totalSteps={stepCount}
               cookTimeMinutes={cookTimeMinutes}
               sessionStepXpEarned={sessionStepXpEarned}
               completionBonusXpEarned={completionBonusXpEarned}
               mascotSource={mascotSource}
               onDone={onCelebrationDone}
            />
         ) : null}

         <StepTransitionReward
            visible={stepTransitionVisible}
            headline={stepTransitionHeadline}
            variant={stepTransitionVariant}
            flavorDelta={stepTransitionFlavorDelta}
            textureDelta={stepTransitionTextureDelta}
            skillXpLabel={stepTransitionSkillLabel}
            dishProgress={stepTransitionDishProgress}
            levelUpLabel={stepTransitionLevelLabel}
            countdownSeconds={stepTransitionCountdown}
            onContinue={onStepTransitionContinue}
         />
      </View>
   );
}

export const CookingActiveSession = memo(CookingActiveSessionComponent);

const styles = StyleSheet.create({
   container: {
      flex: 1,
      backgroundColor: colors.primary,
   },
   content: {
      flex: 1,
      overflow: "hidden",
   },
   contentScroll: {
      flex: 1,
   },
   contentScrollContainer: {
      paddingTop: spacing.lg,
      paddingHorizontal: spacing.lg,
      gap: spacing.lg,
   },
   warmBackground: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "#FFFAF5",
   },
   narratorContainer: {
      backgroundColor: colors.primary,
   },
});
