import { memo, useMemo } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import {
   IMPORT_STAGE_LABELS,
   IMPORT_STAGE_ORDER,
   type ImportSessionProgress,
   type ImportStageStatus,
} from "@/components/recipe/import/types";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface ImportLoadingStateProps {
   progress: ImportSessionProgress | null | undefined;
   currentUrl: string;
}

function extractHostname(url: string): string {
   try {
      return new URL(url).hostname.replace(/^www\./i, "");
   } catch {
      return url;
   }
}

function renderStageIndicator(status: ImportStageStatus) {
   switch (status) {
      case "running":
         return <ActivityIndicator size="small" color={colors.primary} />;
      case "completed":
         return <MaterialIcons name="check-circle" size={18} color={colors.success} />;
      case "degraded":
         return <MaterialIcons name="info" size={18} color={colors.accentDark} />;
      case "failed":
         return <MaterialIcons name="error" size={18} color={colors.error} />;
      case "pending":
      default:
         return <MaterialIcons name="radio-button-unchecked" size={18} color={colors.border} />;
   }
}

function ImportLoadingStateComponent({ progress, currentUrl }: ImportLoadingStateProps) {
   const stageByKey = useMemo(() => {
      const map = new Map(progress?.stages.map(stage => [stage.key, stage]) ?? []);
      return map;
   }, [progress?.stages]);

   const hostLabel = extractHostname(progress?.url ?? currentUrl);
   const activeStage = progress?.currentStage
      ? stageByKey.get(progress.currentStage)
      : undefined;

   return (
      <View style={styles.container}>
         <View style={styles.header}>
            <Text style={styles.title}>Importing recipe</Text>
            <Text style={styles.subtitle}>Source: {hostLabel}</Text>
            <Text style={styles.activeMessage}>
               {activeStage?.message ?? "Initializing import session..."}
            </Text>
         </View>

         <View style={styles.stageList}>
            {IMPORT_STAGE_ORDER.map(stageKey => {
               const stage = stageByKey.get(stageKey);
               const status = stage?.status ?? "pending";
               const isCurrent = progress?.currentStage === stageKey && status === "running";

               return (
                  <View key={stageKey} style={styles.stageRow}>
                     <View style={styles.stageIndicator}>{renderStageIndicator(status)}</View>
                     <View style={styles.stageTextWrap}>
                        <Text style={[styles.stageLabel, isCurrent && styles.stageLabelActive]}>
                           {IMPORT_STAGE_LABELS[stageKey]}
                        </Text>
                        {status !== "pending" && stage?.message ? (
                           <Text style={styles.stageMessage}>{stage.message}</Text>
                        ) : null}
                     </View>
                  </View>
               );
            })}
         </View>

         {progress?.degradedWarnings.length ? (
            <View style={styles.degradedCard}>
               <Text style={styles.degradedTitle}>Fallback notice</Text>
               {progress.degradedWarnings.slice(0, 2).map((warning, index) => (
                  <Text key={`${warning}-${index}`} style={styles.degradedText}>
                     {warning}
                  </Text>
               ))}
            </View>
         ) : null}
      </View>
   );
}

export const ImportLoadingState = memo(ImportLoadingStateComponent);

const styles = StyleSheet.create({
   container: {
      width: "100%",
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.borderLight,
      backgroundColor: colors.surface,
      padding: spacing.lg,
      gap: spacing.lg,
   },
   header: {
      gap: spacing.xs,
   },
   title: {
      ...typography.h2,
      color: colors.textPrimary,
   },
   subtitle: {
      ...typography.caption,
      color: colors.textSecondary,
   },
   activeMessage: {
      ...typography.body,
      color: colors.textSecondary,
   },
   stageList: {
      gap: spacing.md,
   },
   stageRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: spacing.sm,
   },
   stageIndicator: {
      width: 20,
      alignItems: "center",
      paddingTop: 2,
   },
   stageTextWrap: {
      flex: 1,
      gap: 2,
   },
   stageLabel: {
      ...typography.bodyBold,
      color: colors.textPrimary,
   },
   stageLabelActive: {
      color: colors.primaryDark,
   },
   stageMessage: {
      ...typography.caption,
      color: colors.textSecondary,
   },
   degradedCard: {
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.accentLight,
      backgroundColor: "#FFF9F1",
      padding: spacing.sm,
      gap: spacing.xs,
   },
   degradedTitle: {
      ...typography.label,
      color: colors.accentDark,
      fontWeight: "700",
   },
   degradedText: {
      ...typography.caption,
      color: colors.textSecondary,
   },
});
