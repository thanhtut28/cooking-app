import { memo, useCallback, useRef, useState } from "react";
import {
   Keyboard,
   Pressable,
   StyleSheet,
   Text,
   TextInput,
   View,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { Button } from "@/components/ui/button";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

interface ImportBrowserStateProps {
   browserErrorMessage: string | null;
   browserUrl: string;
   enteredUrl: string;
   onEnteredUrlChange: (value: string) => void;
   onImport: () => void;
   onNavigationStateChange: (state: { url: string }) => void;
   onNavigateToEnteredUrl: () => void;
   onPageLoadError: (message?: string) => void;
   showImportButton: boolean;
}

function ImportBrowserStateComponent({
   browserErrorMessage,
   browserUrl,
   enteredUrl,
   onEnteredUrlChange,
   onImport,
   onNavigationStateChange,
   onNavigateToEnteredUrl,
   onPageLoadError,
   showImportButton,
}: ImportBrowserStateProps) {
   const insets = useSafeAreaInsets();
   const webViewRef = useRef<WebView>(null);
   const [canGoBack, setCanGoBack] = useState(false);
   const [canGoForward, setCanGoForward] = useState(false);
   const [isPageLoading, setIsPageLoading] = useState(true);

   const handleGoBack = useCallback(() => {
      if (canGoBack) {
         webViewRef.current?.goBack();
      }
   }, [canGoBack]);

   const handleGoForward = useCallback(() => {
      if (canGoForward) {
         webViewRef.current?.goForward();
      }
   }, [canGoForward]);

   const handleReload = useCallback(() => {
      webViewRef.current?.reload();
   }, []);

   return (
      <View style={styles.container}>
         <View style={styles.topChrome}>
            <View style={styles.urlBar}>
               <View style={styles.urlLeadIconWell}>
                  <MaterialIcons name="public" size={16} color={colors.textSecondary} />
               </View>
               <TextInput
                  value={enteredUrl}
                  onChangeText={onEnteredUrlChange}
                  style={styles.urlInput}
                  placeholder="Search or enter website"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="go"
                  onSubmitEditing={() => {
                     Keyboard.dismiss();
                     onNavigateToEnteredUrl();
                  }}
               />
               <Pressable style={styles.urlGoButton} onPress={onNavigateToEnteredUrl}>
                  <MaterialIcons name="arrow-forward" size={18} color="white" />
               </Pressable>
            </View>

            {browserErrorMessage ? (
               <View style={styles.browserErrorPill}>
                  <MaterialIcons name="warning-amber" size={14} color={colors.error} />
                  <Text style={styles.browserErrorText}>{browserErrorMessage}</Text>
               </View>
            ) : null}
         </View>

         <View style={styles.webViewContainer}>
            <WebView
               ref={webViewRef}
               source={{ uri: browserUrl }}
               onNavigationStateChange={state => {
                  setCanGoBack(state.canGoBack);
                  setCanGoForward(state.canGoForward);
                  setIsPageLoading(state.loading);
                  onNavigationStateChange({ url: state.url });
               }}
               onLoadStart={() => {
                  setIsPageLoading(true);
               }}
               onLoadEnd={() => {
                  setIsPageLoading(false);
               }}
               onError={event => {
                  onPageLoadError(event.nativeEvent.description);
               }}
               setSupportMultipleWindows={false}
               startInLoadingState
            />
         </View>

         <View style={[styles.stickyFooter, { paddingBottom: insets.bottom + spacing.sm }]}>
            <View style={styles.browserToolbar}>
               <Pressable
                  style={[styles.toolbarButton, !canGoBack && styles.toolbarButtonDisabled]}
                  onPress={handleGoBack}
                  disabled={!canGoBack}
               >
                  <MaterialIcons name="arrow-back" size={18} color={colors.textPrimary} />
               </Pressable>
               <Pressable
                  style={[styles.toolbarButton, !canGoForward && styles.toolbarButtonDisabled]}
                  onPress={handleGoForward}
                  disabled={!canGoForward}
               >
                  <MaterialIcons name="arrow-forward" size={18} color={colors.textPrimary} />
               </Pressable>
               <Pressable style={styles.toolbarButton} onPress={handleReload}>
                  <MaterialIcons name="refresh" size={18} color={colors.textPrimary} />
               </Pressable>
            </View>

            {showImportButton ? (
               <Button
                  title={isPageLoading ? "Loading page..." : "Import Recipe"}
                  onPress={onImport}
                  disabled={isPageLoading}
               />
            ) : null}
         </View>
      </View>
   );
}

export const ImportBrowserState = memo(ImportBrowserStateComponent);

const styles = StyleSheet.create({
   container: {
      flex: 1,
      paddingTop: spacing.sm,
      backgroundColor: colors.background,
   },
   topChrome: {
      paddingHorizontal: spacing.lg,
      gap: spacing.xs,
   },
   urlBar: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.borderLight,
      backgroundColor: "#FFFFFF",
      paddingLeft: spacing.xs,
      paddingRight: spacing.xs,
      minHeight: 46,
   },
   urlLeadIconWell: {
      width: 30,
      alignItems: "center",
      justifyContent: "center",
   },
   urlInput: {
      flex: 1,
      paddingVertical: spacing.sm,
      paddingRight: spacing.xs,
      ...typography.caption,
      color: colors.textPrimary,
   },
   urlGoButton: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
   },
   browserErrorPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.errorLight,
      backgroundColor: "#FFF7F5",
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
   },
   browserErrorText: {
      ...typography.caption,
      color: colors.error,
      flex: 1,
   },
   webViewContainer: {
      flex: 1,
      marginTop: spacing.sm,
      marginHorizontal: spacing.lg,
      borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.borderLight,
      backgroundColor: "#FFFFFF",
   },
   stickyFooter: {
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
      paddingTop: spacing.md,
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.background,
      gap: spacing.sm,
   },
   browserToolbar: {
      flexDirection: "row",
      gap: spacing.sm,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.borderLight,
      backgroundColor: "#FFFFFF",
      padding: spacing.xs,
   },
   toolbarButton: {
      flex: 1,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderLight,
      minHeight: 40,
      alignItems: "center",
      justifyContent: "center",
   },
   toolbarButtonDisabled: {
      opacity: 0.45,
   },
});
