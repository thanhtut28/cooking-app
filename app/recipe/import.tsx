import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ImportBrowserState } from "@/components/recipe/import/import-browser-state";
import { ImportErrorState } from "@/components/recipe/import/import-error-state";
import { ImportHeader } from "@/components/recipe/import/import-header";
import { ImportPreviewState } from "@/components/recipe/import/import-preview-state";
import { IMPORT_LOADING_MESSAGES } from "@/components/recipe/import/types";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { useRecipeImportFlow } from "@/lib/hooks/use-recipe-import-flow";

export default function ImportRecipeScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const {
      browserErrorMessage,
      browserUrl,
      currentUrl,
      editedTitle,
      enteredUrl,
      errorMessage,
      parsedRecipe,
      cookbooks,
      saving,
      screenState,
      showImportButton,
      selectedCookbookIds,
      toggleCookbook,
      handleBrowserLoadError,
      handleBrowserNavigationStateChange,
      handleImportFromCurrentPage,
      handleNavigateToEnteredUrl,
      setEditedTitle,
      setEnteredUrl,
      userStatus,
      handleReset,
      handleSave,
   } = useRecipeImportFlow();

   return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
         <View style={styles.bgAccent} />
         <ImportHeader onBack={() => router.back()} />

         {screenState === "browser" ? (
            <ImportBrowserState
               browserErrorMessage={browserErrorMessage}
               browserUrl={browserUrl}
               enteredUrl={enteredUrl}
               onEnteredUrlChange={setEnteredUrl}
               onNavigateToEnteredUrl={handleNavigateToEnteredUrl}
               onNavigationStateChange={handleBrowserNavigationStateChange}
               onPageLoadError={handleBrowserLoadError}
               onImport={() => {
                  void handleImportFromCurrentPage();
               }}
               showImportButton={showImportButton}
            />
         ) : null}

         {screenState === "loading" ? (
            <View style={styles.centeredState}>
               <LoadingSpinner
                  messages={[
                     `Analyzing ${currentUrl}`,
                     ...IMPORT_LOADING_MESSAGES,
                  ]}
               />
            </View>
         ) : null}

         {screenState === "error" ? (
            <ScrollView
               style={styles.flex}
               contentContainerStyle={styles.content}
               keyboardShouldPersistTaps="handled"
            >
               <Animated.View entering={FadeIn.duration(200)}>
                  <ImportErrorState errorMessage={errorMessage} onRetry={handleReset} />
               </Animated.View>
            </ScrollView>
         ) : null}

         {screenState === "preview" && parsedRecipe ? (
            <ScrollView
               style={styles.flex}
               contentContainerStyle={styles.content}
               keyboardShouldPersistTaps="handled"
            >
               <Animated.View entering={SlideInDown.duration(200).springify()}>
                  <ImportPreviewState
                     editedTitle={editedTitle}
                     onEditedTitleChange={setEditedTitle}
                     onSave={startCooking => {
                        void handleSave(startCooking);
                     }}
                     cookbooks={cookbooks}
                     selectedCookbookIds={selectedCookbookIds}
                     onToggleCookbook={toggleCookbook}
                     parsedRecipe={parsedRecipe}
                     saving={saving}
                     userReady={userStatus === "ready"}
                  />
               </Animated.View>
            </ScrollView>
         ) : null}
      </View>
   );
}

const styles = StyleSheet.create({
   flex: {
      flex: 1,
   },
   container: {
      flex: 1,
      backgroundColor: colors.background,
   },
   bgAccent: {
      position: "absolute",
      width: 220,
      height: 220,
      borderRadius: 110,
      top: -120,
      right: -70,
      backgroundColor: `${colors.blue}12`,
   },
   content: {
      padding: spacing.xl,
      paddingBottom: spacing.xxxl,
   },
   centeredState: {
      flex: 1,
      paddingHorizontal: spacing.xl,
      alignItems: "center",
      justifyContent: "center",
   },
});
