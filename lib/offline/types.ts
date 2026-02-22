import type { Doc } from "@/convex/_generated/dataModel";

export interface OfflineIngredientCatalogEntry {
  canonicalName: string;
  iconKey: string;
  section: Doc<"grocery_items">["section"];
  aliases: string[];
  keywords: string[];
}

export interface OfflineSnapshot {
  pulledAt: number;
  recipes: Doc<"recipes">[];
  cookbooks: Doc<"cookbooks">[];
  cookbookRecipeLinks: Doc<"cookbook_recipe_links">[];
  groceryLists: Doc<"grocery_lists">[];
  groceryItems: Doc<"grocery_items">[];
  ingredientCatalog: OfflineIngredientCatalogEntry[];
  activeCookingTimers: Doc<"active_cooking_timers">[];
}

export type OfflineOutboxOperationType =
  | "createCookbook"
  | "setRecipeCookbooks"
  | "updateRecipePreferredServings"
  | "ensureActiveGroceryList"
  | "createGroceryList"
  | "setActiveGroceryList"
  | "renameGroceryList"
  | "deleteGroceryList"
  | "upsertGroceryItemFromCatalog"
  | "createManualGroceryItem"
  | "toggleGroceryItemChecked"
  | "updateGroceryItem"
  | "removeGroceryItem"
  | "addRecipeIngredientsToActiveList"
  | "upsertActiveCookingTimer"
  | "clearActiveCookingTimer"
  | "recordRecipeCompleted"
  | "recordStepInteraction";

interface OfflineOutboxOperationBase {
  id: string;
  type: OfflineOutboxOperationType;
  createdAt: number;
  dedupeKey: string;
  retryCount: number;
}

export interface CreateCookbookOfflineOperation extends OfflineOutboxOperationBase {
  type: "createCookbook";
  payload: {
    name: string;
    clientUpdatedAt: number;
  };
}

export interface SetRecipeCookbooksOfflineOperation extends OfflineOutboxOperationBase {
  type: "setRecipeCookbooks";
  payload: {
    recipeId: string;
    cookbookIds: string[];
    clientUpdatedAt: number;
  };
}

export interface UpdateRecipePreferredServingsOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "updateRecipePreferredServings";
  payload: {
    recipeId: string;
    preferredServings: number;
    clientUpdatedAt: number;
  };
}

export interface UpsertActiveCookingTimerOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "upsertActiveCookingTimer";
  payload: {
    recipeId: string;
    stepIndex: number;
    timerStatus: "running" | "paused" | "idle" | "completed";
    stepDurationSeconds?: number;
    pausedRemainingSeconds?: number;
    timerEndAtMs?: number;
    clientUpdatedAt: number;
  };
}

export interface EnsureActiveGroceryListOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "ensureActiveGroceryList";
  payload: {};
}

export interface CreateGroceryListOfflineOperation extends OfflineOutboxOperationBase {
  type: "createGroceryList";
  payload: {
    name: string;
    clientUpdatedAt: number;
  };
}

export interface SetActiveGroceryListOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "setActiveGroceryList";
  payload: {
    listId: string;
    clientUpdatedAt: number;
  };
}

export interface RenameGroceryListOfflineOperation extends OfflineOutboxOperationBase {
  type: "renameGroceryList";
  payload: {
    listId: string;
    name: string;
    clientUpdatedAt: number;
  };
}

export interface DeleteGroceryListOfflineOperation extends OfflineOutboxOperationBase {
  type: "deleteGroceryList";
  payload: {
    listId: string;
    clientUpdatedAt: number;
  };
}

export interface UpsertGroceryItemFromCatalogOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "upsertGroceryItemFromCatalog";
  payload: {
    listId: string;
    ingredientName: string;
    quantity?: string;
    unit?: string;
    sourceRecipeId?: string;
    clientUpdatedAt: number;
  };
}

export interface CreateManualGroceryItemOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "createManualGroceryItem";
  payload: {
    listId: string;
    name: string;
    quantity?: string;
    unit?: string;
    section?: Doc<"grocery_items">["section"];
    clientUpdatedAt: number;
  };
}

export interface ToggleGroceryItemCheckedOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "toggleGroceryItemChecked";
  payload: {
    itemId: string;
    isChecked: boolean;
    clientUpdatedAt: number;
  };
}

export interface UpdateGroceryItemOfflineOperation extends OfflineOutboxOperationBase {
  type: "updateGroceryItem";
  payload: {
    itemId: string;
    name?: string;
    quantity?: string;
    unit?: string;
    section?: Doc<"grocery_items">["section"];
    clientUpdatedAt: number;
  };
}

export interface RemoveGroceryItemOfflineOperation extends OfflineOutboxOperationBase {
  type: "removeGroceryItem";
  payload: {
    itemId: string;
  };
}

export interface AddRecipeIngredientsToActiveListOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "addRecipeIngredientsToActiveList";
  payload: {
    recipeId: string;
    clientUpdatedAt: number;
  };
}

export interface ClearActiveCookingTimerOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "clearActiveCookingTimer";
  payload: {
    recipeId: string;
    clientUpdatedAt: number;
  };
}

export interface RecordRecipeCompletedOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "recordRecipeCompleted";
  payload: {
    recipeId: string;
    clientEventId: string;
    timezone?: string;
    cookSessionStartedAt?: number;
    occurredAt: number;
  };
}

export interface RecordStepInteractionOfflineOperation
  extends OfflineOutboxOperationBase {
  type: "recordStepInteraction";
  payload: {
    recipeId: string;
    clientSessionId: string;
    stepIndex: number;
    interactionType: "checklist_complete" | "timer_complete";
    checklistItemId?: string;
    clientEventId: string;
    timezone?: string;
    occurredAt: number;
  };
}

export type OfflineOutboxOperation =
  | CreateCookbookOfflineOperation
  | SetRecipeCookbooksOfflineOperation
  | UpdateRecipePreferredServingsOfflineOperation
  | EnsureActiveGroceryListOfflineOperation
  | CreateGroceryListOfflineOperation
  | SetActiveGroceryListOfflineOperation
  | RenameGroceryListOfflineOperation
  | DeleteGroceryListOfflineOperation
  | UpsertGroceryItemFromCatalogOfflineOperation
  | CreateManualGroceryItemOfflineOperation
  | ToggleGroceryItemCheckedOfflineOperation
  | UpdateGroceryItemOfflineOperation
  | RemoveGroceryItemOfflineOperation
  | AddRecipeIngredientsToActiveListOfflineOperation
  | UpsertActiveCookingTimerOfflineOperation
  | ClearActiveCookingTimerOfflineOperation
  | RecordRecipeCompletedOfflineOperation
  | RecordStepInteractionOfflineOperation;
