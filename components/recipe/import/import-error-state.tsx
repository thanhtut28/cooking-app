import { memo } from "react";
import { StyleSheet, Text } from "react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface ImportErrorStateProps {
   errorMessage: string;
   onRetry: () => void;
}

function ImportErrorStateComponent({ errorMessage, onRetry }: ImportErrorStateProps) {
   return (
      <>
         <Card style={styles.errorCard}>
            <Text style={styles.errorText}>
               {errorMessage || "Hmm, I couldn't find a recipe there. Double-check the URL?"}
            </Text>
         </Card>
         <Button
            title="Try Again"
            onPress={onRetry}
            variant="secondary"
            color={colors.coral}
            style={styles.retryButton}
         />
      </>
   );
}

export const ImportErrorState = memo(ImportErrorStateComponent);

const styles = StyleSheet.create({
   errorCard: {
      backgroundColor: colors.errorLight,
      borderColor: colors.error,
   },
   errorText: {
      ...typography.body,
      color: colors.error,
   },
   retryButton: {
      marginTop: spacing.lg,
   },
});
