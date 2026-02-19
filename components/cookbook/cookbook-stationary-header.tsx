import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { ChunkyButton } from "@/components/ui/chunky";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface CookbookStationaryHeaderProps {
   onCreateCookbook: () => void;
}

function PlusIcon({ size = 14 }: { size?: number }) {
   return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
         <Path d="M12 5v14M5 12h14" stroke="white" strokeWidth={4} strokeLinecap="round" />
      </Svg>
   );
}

function CookbookStationaryHeaderComponent({
   onCreateCookbook,
}: CookbookStationaryHeaderProps) {
   return (
      <View style={styles.stationaryHeader}>
         <Text style={styles.stationaryTitle}>Cookbook</Text>
         <ChunkyButton
            title="NEW"
            onPress={onCreateCookbook}
            style={styles.headerButtonWrapper}
            height={44}
            depth={4}
            radius={14}
            glossVariant="header"
            leftAccessory={<PlusIcon size={14} />}
            textStyle={styles.headerButtonLabel}
         />
      </View>
   );
}

export const CookbookStationaryHeader = memo(CookbookStationaryHeaderComponent);

const styles = StyleSheet.create({
   stationaryHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xl,
      paddingBottom: spacing.sm,
      backgroundColor: colors.background,
   },
   stationaryTitle: {
      ...typography.h2,
      fontSize: 32,
      color: colors.textPrimary,
   },
   headerButtonWrapper: {
      width: 86,
      height: 41,
   },
   headerButtonLabel: {
      ...typography.bodyBold,
      color: "white",
      fontSize: 14,
      letterSpacing: 0.5,
   },
});
