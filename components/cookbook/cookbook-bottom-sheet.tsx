import { memo, type ReactNode } from "react";
import {
   KeyboardAvoidingView,
   Modal,
   Platform,
   Pressable,
   StyleSheet,
   View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";

interface CookbookBottomSheetProps {
   visible: boolean;
   onClose: () => void;
   children: ReactNode;
}

function CookbookBottomSheetComponent({ visible, onClose, children }: CookbookBottomSheetProps) {
   const insets = useSafeAreaInsets();

   return (
      <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
         <View style={styles.overlay}>
            <Pressable style={styles.backdrop} onPress={onClose} />
            <KeyboardAvoidingView
               behavior={Platform.OS === "ios" ? "padding" : undefined}
               style={styles.sheetDock}
            >
               <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
                  <View style={styles.sheetHandle} />
                  {children}
               </View>
            </KeyboardAvoidingView>
         </View>
      </Modal>
   );
}

export const CookbookBottomSheet = memo(CookbookBottomSheetComponent);

const styles = StyleSheet.create({
   overlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(14, 17, 24, 0.34)",
   },
   backdrop: {
      ...StyleSheet.absoluteFillObject,
   },
   sheetDock: {
      width: "100%",
      justifyContent: "flex-end",
   },
   sheet: {
      backgroundColor: "#FFFFFF",
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      gap: spacing.md,
      borderWidth: 1,
      borderColor: colors.borderLight,
   },
   sheetHandle: {
      alignSelf: "center",
      width: 42,
      height: 5,
      borderRadius: 999,
      backgroundColor: colors.border,
   },
});
