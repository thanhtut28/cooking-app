import { useAction, useMutation, useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import type {
   ImportScreenState,
   ImportSessionProgress,
   ParsedRecipe,
} from "@/components/recipe/import/types";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useDevUser } from "@/lib/hooks/use-dev-user";
import { getDeviceTimezone } from "@/lib/utils/device-timezone";
import { isValidUrl } from "@/lib/utils/validate-url";

interface CookbookOption {
   _id: Id<"cookbooks">;
   name: string;
}

interface BrowserNavigationState {
   url: string;
}

interface UseRecipeImportFlowResult {
   browserErrorMessage: string | null;
   browserUrl: string;
   currentUrl: string;
   editedTitle: string;
   enteredUrl: string;
   errorMessage: string;
   parsedRecipe: ParsedRecipe | null;
   importProgress: ImportSessionProgress | null;
   cookbooks: CookbookOption[];
   selectedCookbookIds: Id<"cookbooks">[];
   saving: boolean;
   screenState: ImportScreenState;
   showImportButton: boolean;
   toggleCookbook: (cookbookId: Id<"cookbooks">) => void;
   setEditedTitle: (value: string) => void;
   setEnteredUrl: (value: string) => void;
   userStatus: "loading" | "ready" | "error";
   handleBrowserLoadError: (message?: string) => void;
   handleBrowserNavigationStateChange: (state: BrowserNavigationState) => void;
   handleImportFromCurrentPage: () => Promise<void>;
   handleNavigateToEnteredUrl: () => void;
   handleReset: () => void;
   handleSave: (startCooking?: boolean) => Promise<void>;
}

const DEFAULT_BROWSER_URL = "https://www.google.com";

function createImportRequestId(): string {
   return `import-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeUrlInput(value: string): string {
   const trimmedValue = value.trim();
   if (!trimmedValue) {
      return "";
   }

   if (/^https?:\/\//i.test(trimmedValue)) {
      return trimmedValue;
   }

   return `https://${trimmedValue}`;
}

function isSearchHost(url: string): boolean {
   try {
      const parsedUrl = new URL(url);
      const hostname = parsedUrl.hostname.toLowerCase();

      if (hostname.includes("google.")) {
         return true;
      }

      if (hostname === "bing.com" || hostname.endsWith(".bing.com")) {
         return true;
      }

      if (hostname === "search.yahoo.com" || hostname.endsWith(".search.yahoo.com")) {
         return true;
      }

      if (hostname === "duckduckgo.com" || hostname.endsWith(".duckduckgo.com")) {
         return true;
      }

      return false;
   } catch {
      return false;
   }
}

function shouldShowImportButton(url: string): boolean {
   if (!isValidUrl(url)) {
      return false;
   }

   return !isSearchHost(url);
}

export function useRecipeImportFlow(): UseRecipeImportFlowResult {
   const router = useRouter();
   const { status: userStatus, userId } = useDevUser();

   const importFromUrl = useAction(api.recipes.importFromUrl.importFromUrl);
   const saveRecipe = useMutation(api.recipes.saveRecipe.saveRecipe);
   const setRecipeCookbooks = useMutation(api.cookbooks.setRecipeCookbooks.setRecipeCookbooks);
   const cookbooks = useQuery(
      api.cookbooks.listUserCookbooks.listUserCookbooks,
      userStatus === "ready" && userId ? {} : "skip",
   );

   const [browserUrl, setBrowserUrl] = useState(DEFAULT_BROWSER_URL);
   const [currentUrl, setCurrentUrl] = useState(DEFAULT_BROWSER_URL);
   const [enteredUrl, setEnteredUrl] = useState(DEFAULT_BROWSER_URL);
   const [browserErrorMessage, setBrowserErrorMessage] = useState<string | null>(null);
   const [screenState, setScreenState] = useState<ImportScreenState>("browser");
   const [parsedRecipe, setParsedRecipe] = useState<ParsedRecipe | null>(null);
   const [editedTitle, setEditedTitle] = useState("");
   const [errorMessage, setErrorMessage] = useState("");
   const [saving, setSaving] = useState(false);
   const [selectedCookbookIds, setSelectedCookbookIds] = useState<Id<"cookbooks">[]>([]);
   const [activeImportRequestId, setActiveImportRequestId] = useState<string | null>(null);

   const importProgress = useQuery(
      api.recipes.getImportProgress.getImportProgress,
      userStatus === "ready" && !!activeImportRequestId
         ? { requestId: activeImportRequestId }
         : "skip",
   );

   const showImportButton = useMemo(
      () => shouldShowImportButton(currentUrl),
      [currentUrl],
   );

   const handleNavigateToEnteredUrl = useCallback(() => {
      const normalizedUrl = normalizeUrlInput(enteredUrl);
      if (!isValidUrl(normalizedUrl)) {
         setBrowserErrorMessage("Enter a valid website URL.");
         return;
      }

      setBrowserErrorMessage(null);
      setBrowserUrl(normalizedUrl);
      setEnteredUrl(normalizedUrl);
   }, [enteredUrl]);

   const handleBrowserNavigationStateChange = useCallback((state: BrowserNavigationState) => {
      if (!state.url) {
         return;
      }

      setCurrentUrl(state.url);
      setEnteredUrl(state.url);
      setBrowserErrorMessage(null);
   }, []);

   const handleBrowserLoadError = useCallback((message?: string) => {
      setBrowserErrorMessage(message ?? "Unable to load this page. Try another URL.");
   }, []);

   const handleImportFromCurrentPage = useCallback(async () => {
      const trimmedUrl = currentUrl.trim();
      if (!shouldShowImportButton(trimmedUrl)) {
         return;
      }

      const requestId = createImportRequestId();
      setActiveImportRequestId(requestId);
      setScreenState("loading");
      setErrorMessage("");
      try {
         const recipe = await importFromUrl({ url: trimmedUrl, requestId });
         setParsedRecipe(recipe);
         setEditedTitle(recipe.title);
         setScreenState("preview");
         setActiveImportRequestId(null);
      } catch (err) {
         setErrorMessage(
            err instanceof Error ? err.message : "Something went wrong. Please try again.",
         );
         setScreenState("error");
      }
   }, [currentUrl, importFromUrl]);

   const handleSave = useCallback(
      async (startCooking = false) => {
         if (!parsedRecipe) {
            return;
         }

         if (userStatus !== "ready" || !userId) {
            setErrorMessage(
               userStatus === "error"
                  ? "Unable to set up your user. Please try again."
                  : "User setup is still loading. Please try again.",
            );
            setScreenState("error");
            return;
         }

         setSaving(true);
         try {
            const recipeId = await saveRecipe({
               title: editedTitle || parsedRecipe.title,
               description: parsedRecipe.description || undefined,
               ingredients: parsedRecipe.ingredients,
               steps: parsedRecipe.steps,
               cookTimeMinutes: parsedRecipe.cookTimeMinutes,
               servings: parsedRecipe.servings,
               preferredServings: parsedRecipe.preferredServings,
               difficulty: parsedRecipe.difficulty,
               cuisineType: parsedRecipe.cuisineType,
               imageUrl: parsedRecipe.imageUrl,
               nutrition: parsedRecipe.nutrition,
               sourceUrl: parsedRecipe.sourceUrl,
               importOriginal: parsedRecipe.importOriginal,
               narrativeContent: parsedRecipe.narrativeContent,
               enrichment: parsedRecipe.enrichment,
               clientTimezone: getDeviceTimezone(),
            });

            await setRecipeCookbooks({
               recipeId,
               cookbookIds: selectedCookbookIds,
            });

            router.replace({
               pathname: "/recipe/[id]",
               params: {
                  id: recipeId,
                  ...(startCooking ? { startCooking: "true" } : {}),
               },
            });
         } catch {
            setErrorMessage("Failed to save recipe. Please try again.");
            setScreenState("error");
         } finally {
            setSaving(false);
         }
      },
      [
         editedTitle,
         parsedRecipe,
         router,
         saveRecipe,
         selectedCookbookIds,
         setRecipeCookbooks,
         userId,
         userStatus,
      ],
   );

   const handleReset = useCallback(() => {
      setScreenState("browser");
      setErrorMessage("");
      setParsedRecipe(null);
      setActiveImportRequestId(null);
      setSelectedCookbookIds([]);
   }, []);

   const toggleCookbook = useCallback((cookbookId: Id<"cookbooks">) => {
      setSelectedCookbookIds((current) =>
         current.some((id) => id === cookbookId)
            ? current.filter((id) => id !== cookbookId)
            : [...current, cookbookId],
      );
   }, []);

   return {
      browserErrorMessage,
      browserUrl,
      currentUrl,
      editedTitle,
      enteredUrl,
      errorMessage,
      parsedRecipe,
      importProgress: importProgress ?? null,
      cookbooks: (cookbooks ?? []).map((cookbook) => ({ _id: cookbook._id, name: cookbook.name })),
      selectedCookbookIds,
      saving,
      screenState,
      showImportButton,
      toggleCookbook,
      setEditedTitle,
      setEnteredUrl,
      userStatus,
      handleBrowserLoadError,
      handleBrowserNavigationStateChange,
      handleImportFromCurrentPage,
      handleNavigateToEnteredUrl,
      handleReset,
      handleSave,
   };
}
