import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/text-input";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface ImportInputStateProps {
   canImport: boolean;
   onImport: () => void;
   onUrlChange: (value: string) => void;
   url: string;
}

function LinkIcon() {
   return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
         <Path
            d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
            stroke={colors.textSecondary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
         <Path
            d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
            stroke={colors.textSecondary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
      </Svg>
   );
}

function ImportInputStateComponent({
   canImport,
   onImport,
   onUrlChange,
   url,
}: ImportInputStateProps) {
   return (
      <View style={styles.inputSection}>
         <TextInput
            value={url}
            onChangeText={onUrlChange}
            placeholder="Paste a recipe URL..."
            autoFocus
            icon={<LinkIcon />}
         />
         <Text style={styles.helperText}>Works with most recipe websites</Text>
         <Button title="Import Recipe" onPress={onImport} disabled={!canImport} style={styles.importButton} />
      </View>
   );
}

export const ImportInputState = memo(ImportInputStateComponent);

const styles = StyleSheet.create({
   inputSection: {
      gap: spacing.md,
   },
   helperText: {
      ...typography.caption,
      color: colors.textSecondary,
   },
   importButton: {
      marginTop: spacing.sm,
   },
});
