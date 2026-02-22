import { useMutation } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { getDeviceTimezone } from "@/lib/utils/device-timezone";

interface QueueRecipeCompletedOfflineInput {
   clientEventId: string;
   occurredAt: number;
   timezone?: string;
}

interface UseCookingCompletionParams {
   recipeId: Id<"recipes"> | null;
   isOnline: boolean;
   queueRecipeCompletedOffline: (input: QueueRecipeCompletedOfflineInput) => Promise<void>;
}

interface UseCookingCompletionResult {
   showCelebration: boolean;
   completionBonusXpEarned: number;
   triggerCompletionFlow: () => Promise<void>;
}

export function useCookingCompletion({
   recipeId,
   isOnline,
   queueRecipeCompletedOffline,
}: UseCookingCompletionParams): UseCookingCompletionResult {
   const recordRecipeCompleted = useMutation(
      api.gamification.recordRecipeCompleted.recordRecipeCompleted,
   );

   const [showCelebration, setShowCelebration] = useState(false);
   const [completionBonusXpEarned, setCompletionBonusXpEarned] = useState(0);
   const [isRecordingCompletion, setIsRecordingCompletion] = useState(false);
   const celebrationTriggeredRef = useRef(false);

   const triggerCompletionFlow = useCallback(async () => {
      if (!recipeId || isRecordingCompletion || celebrationTriggeredRef.current) {
         return;
      }

      celebrationTriggeredRef.current = true;
      setIsRecordingCompletion(true);

      const occurredAt = Date.now();
      const timezone = getDeviceTimezone();
      const clientEventId = `cook-${String(recipeId)}-${occurredAt}-${Math.random()
         .toString(36)
         .slice(2, 8)}`;

      let xpEarned = 0;
      try {
         if (!isOnline) {
            await queueRecipeCompletedOffline({ clientEventId, occurredAt, timezone });
         } else {
            try {
               const result = await recordRecipeCompleted({
                  recipeId,
                  timezone,
                  source: "full_cook_finish",
                  clientEventId,
                  occurredAt,
               });
               xpEarned = result.xpDelta;
            } catch {
               await queueRecipeCompletedOffline({ clientEventId, occurredAt, timezone });
            }
         }
      } finally {
         setCompletionBonusXpEarned(xpEarned);
         setShowCelebration(true);
         setIsRecordingCompletion(false);
      }
   }, [
      isOnline,
      isRecordingCompletion,
      queueRecipeCompletedOffline,
      recipeId,
      recordRecipeCompleted,
   ]);

   useEffect(() => {
      celebrationTriggeredRef.current = false;
      setShowCelebration(false);
      setCompletionBonusXpEarned(0);
      setIsRecordingCompletion(false);
   }, [recipeId]);

   return {
      showCelebration,
      completionBonusXpEarned,
      triggerCompletionFlow,
   };
}
