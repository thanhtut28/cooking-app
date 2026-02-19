import { memo } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Button } from "@/components/ui/button";
import { ChunkyButton } from "@/components/ui/chunky";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface CookbookStatePanelProps {
   mode: "loading" | "error" | "empty";
   errorMessage?: string | null;
   onImport: () => void;
   onRetry: () => void;
}

function PlusIcon({ size = 18 }: { size?: number }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path d="M12 5v14M5 12h14" stroke="white" strokeWidth={4} strokeLinecap="round" />
      </Svg>
   );
}

function CookbookStatePanelComponent({ mode, errorMessage, onImport, onRetry }: CookbookStatePanelProps) {
   if (mode === "loading") {
      return (
         <View style={styles.loadingState}>
            <LoadingSpinner messages={["Loading your cookbook..."]} />
         </View>
      );
   }

   if (mode === "error") {
      return (
         <View style={styles.errorState}>
            <Text style={styles.errorTitle}>Unable to load your cookbook</Text>
            <Text style={styles.errorText}>{errorMessage ?? "Please try again."}</Text>
            <Button
               title="Retry"
               onPress={onRetry}
               variant="secondary"
               color={colors.coral}
               style={styles.errorCta}
            />
         </View>
      );
   }

   return (
      <View style={styles.emptyState}>
         <View style={styles.emptyTextContainer}>
            <Text style={styles.emptyTitle}>Your Cookbook is Empty</Text>
            <Text style={styles.emptyDescription}>
               Import your first recipe to start your cookbook library!
            </Text>
         </View>
         <ChunkyButton
            title="Import a Recipe"
            onPress={onImport}
            style={styles.emptyButtonWrapper}
            height={56}
            depth={6}
            radius={16}
            glossVariant="header"
            leftAccessory={<PlusIcon size={18} />}
            textStyle={styles.emptyButtonLabel}
            contentGap={8}
         />
      </View>
   );
}

export const CookbookStatePanel = memo(CookbookStatePanelComponent);

interface CookbookPaginationFooterProps {
   isLoadingMore: boolean;
}

function CookbookPaginationFooterComponent({ isLoadingMore }: CookbookPaginationFooterProps) {
   return (
      <>
         {isLoadingMore ? (
            <View style={styles.paginationLoader}>
               <ActivityIndicator size="small" color={colors.primary} />
            </View>
         ) : null}
         <View style={styles.bottomSpacer} />
      </>
   );
}

export const CookbookPaginationFooter = memo(CookbookPaginationFooterComponent);

const styles = StyleSheet.create({
   paginationLoader: {
      paddingVertical: spacing.md,
      alignItems: "center",
      justifyContent: "center",
   },
   bottomSpacer: {
      height: 80,
   },
   loadingState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
   },
   errorState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xxl,
      gap: spacing.sm,
   },
   errorTitle: {
      ...typography.h3,
      color: colors.textPrimary,
      textAlign: "center",
   },
   errorText: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: "center",
   },
   errorCta: {
      marginTop: spacing.sm,
   },
   emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xxl,
      paddingBottom: 60,
      gap: spacing.xl,
   },
   emptyTextContainer: {
      alignItems: "center",
      gap: spacing.xs,
   },
   emptyTitle: {
      ...typography.h3,
      color: colors.textPrimary,
      fontSize: 24,
      textAlign: "center",
   },
   emptyDescription: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: "center",
      opacity: 0.7,
      lineHeight: 20,
   },
   emptyButtonWrapper: {
      width: 200,
      height: 53,
   },
   emptyButtonLabel: {
      ...typography.bodyBold,
      color: "white",
      fontSize: 16,
      letterSpacing: -0.2,
   },
});
