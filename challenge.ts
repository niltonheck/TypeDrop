// ============================================================
// Typed Recipe Box: Ingredient Scaling, Diet Filtering & Shopping List
// ============================================================
// REQUIREMENTS
// 1. Define the types described in the stubs below (no `any`, no `as`).
// 2. Implement `scaleRecipe`   — returns a new Recipe with all ingredient
//    quantities multiplied by (targetServings / recipe.servings).
//    The original recipe must NOT be mutated.
// 3. Implement `filterRecipes` — returns only recipes that satisfy EVERY
//    tag in `requiredTags` (i.e. AND semantics, not OR).
// 4. Implement `buildShoppingList` — merges ingredients across an array
//    of recipes into a ShoppingList. Ingredients sharing the same name
//    AND unit are combined (quantities summed). Different units for the
//    same ingredient name are kept as separate entries.
// 5. Implement `formatShoppingList` — returns a human-readable string,
//    one entry per line, formatted as:
//      "<quantity> <unit> <name>"   e.g. "2.5 cup flour"
//    Lines must be sorted alphabetically by ingredient name, then by unit.
// ============================================================

// --------------- Unit types ---------------

/** Allowed measurement units in the app. */
export type Unit =
  | "g"
  | "kg"
  | "ml"
  | "l"
  | "tsp"
  | "tbsp"
  | "cup"
  | "piece"
  | "pinch";

// --------------- Dietary tags ---------------

/** Recognised dietary tags. */
export type DietTag =
  | "vegan"
  | "vegetarian"
  | "gluten-free"
  | "dairy-free"
  | "nut-free";

// --------------- Core domain types ---------------

export interface Ingredient {
  name: string;       // e.g. "flour"
  quantity: number;   // must be > 0
  unit: Unit;
}

export interface Recipe {
  id: string;
  title: string;
  servings: number;         // must be > 0
  dietTags: DietTag[];
  ingredients: Ingredient[];
}

// A shopping list entry is an ingredient without an id context —
// it represents a merged, consolidated quantity.
export type ShoppingListEntry = Ingredient; // same shape, semantic alias

/** Map from a compound key `"<name>|<unit>"` to the consolidated entry. */
export type ShoppingList = Map<string, ShoppingListEntry>;

// --------------- TODO: implement these functions ---------------

/**
 * Returns a NEW Recipe scaled so that it yields `targetServings`.
 * All ingredient quantities are proportionally adjusted.
 * Throws a RangeError if `targetServings` is not a positive number.
 *
 * @param recipe        - The source recipe (must not be mutated).
 * @param targetServings - The desired number of servings (> 0).
 */
export function scaleRecipe(recipe: Recipe, targetServings: number): Recipe {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Returns the subset of `recipes` that carry ALL tags in `requiredTags`.
 * If `requiredTags` is empty, all recipes are returned unchanged.
 *
 * @param recipes      - The full recipe collection to filter.
 * @param requiredTags - Every tag listed here must be present on a recipe.
 */
export function filterRecipes(
  recipes: Recipe[],
  requiredTags: DietTag[]
): Recipe[] {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Merges the ingredients from all supplied recipes into a single ShoppingList.
 * Ingredients with the same `name` AND `unit` have their quantities summed.
 * Ingredients with the same `name` but different `unit` are separate entries.
 *
 * @param recipes - Recipes whose ingredients should be consolidated.
 */
export function buildShoppingList(recipes: Recipe[]): ShoppingList {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Converts a ShoppingList into a sorted, human-readable string.
 * Format per line: "<quantity> <unit> <name>"
 * Sorted first by ingredient name (A→Z), then by unit (A→Z).
 *
 * @param list - The shopping list produced by `buildShoppingList`.
 */
export function formatShoppingList(list: ShoppingList): string {
  // TODO
  throw new Error("Not implemented");
}
