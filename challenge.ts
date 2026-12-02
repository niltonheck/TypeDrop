// ============================================================
// Typed Recipe Box: Ingredient Scaling, Dietary Filtering
//                  & Shopping List Builder
// ============================================================
// GOAL: Implement the four functions below so that all types
//       check under strict: true with zero `any` usage.
// ============================================================

// -----------------------------------------------------------
// 1. UNIT TYPES
//    Represent every valid measurement unit as a union.
// -----------------------------------------------------------

/** All supported measurement units in the app. */
export type MeasurementUnit =
  | "g"
  | "kg"
  | "ml"
  | "l"
  | "tsp"
  | "tbsp"
  | "cup"
  | "piece"
  | "pinch";

// -----------------------------------------------------------
// 2. DIETARY LABELS
//    A branded string union — only known labels are valid.
// -----------------------------------------------------------

/** All recognised dietary / lifestyle labels. */
export type DietaryLabel =
  | "vegan"
  | "vegetarian"
  | "gluten-free"
  | "dairy-free"
  | "nut-free"
  | "low-carb";

// -----------------------------------------------------------
// 3. CORE DOMAIN TYPES
// -----------------------------------------------------------

/** A single ingredient line inside a recipe. */
export interface Ingredient {
  readonly name: string;
  readonly amount: number;       // must be > 0
  readonly unit: MeasurementUnit;
}

/** A complete recipe stored in the box. */
export interface Recipe {
  readonly id: string;
  readonly title: string;
  readonly servings: number;     // base serving count, must be > 0
  readonly ingredients: ReadonlyArray<Ingredient>;
  readonly dietaryLabels: ReadonlyArray<DietaryLabel>;
  readonly prepTimeMinutes: number;
}

// -----------------------------------------------------------
// 4. RESULT TYPES
// -----------------------------------------------------------

/**
 * A recipe with its ingredients already scaled to `targetServings`.
 * The original `servings` field reflects the NEW serving count.
 */
export interface ScaledRecipe extends Omit<Recipe, "servings"> {
  readonly servings: number;
}

/**
 * One line in the consolidated shopping list.
 * When the same ingredient appears in multiple recipes the amounts
 * are summed (units must match — see requirements).
 */
export interface ShoppingListEntry {
  readonly ingredientName: string;
  readonly totalAmount: number;
  readonly unit: MeasurementUnit;
  /** Which recipe titles contributed this ingredient. */
  readonly sources: ReadonlyArray<string>;
}

// -----------------------------------------------------------
// 5. FUNCTIONS TO IMPLEMENT
// -----------------------------------------------------------

/**
 * REQUIREMENT 1 — Scale a recipe to a new serving count.
 *
 * - Multiply every ingredient's `amount` by (targetServings / recipe.servings).
 * - Round each scaled amount to 2 decimal places.
 * - Return a new `ScaledRecipe`; do NOT mutate the original.
 * - Throw a `RangeError` with message "targetServings must be > 0"
 *   if `targetServings` is not a positive number.
 */
export function scaleRecipe(
  recipe: Recipe,
  targetServings: number
): ScaledRecipe {
  // TODO: implement
  throw new Error("Not implemented");
}

/**
 * REQUIREMENT 2 — Filter recipes by dietary labels.
 *
 * - Return only recipes that carry ALL of the requested labels.
 * - An empty `requiredLabels` array must return ALL recipes unchanged.
 * - The returned array must be a new array (do not mutate the input).
 */
export function filterByDiet(
  recipes: ReadonlyArray<Recipe>,
  requiredLabels: ReadonlyArray<DietaryLabel>
): Recipe[] {
  // TODO: implement
  throw new Error("Not implemented");
}

/**
 * REQUIREMENT 3 — Build a consolidated shopping list.
 *
 * Given an array of (already-scaled or unscaled) recipes:
 * - Collect every ingredient across all recipes.
 * - Merge entries that share BOTH the same `name` (case-insensitive)
 *   AND the same `unit` by summing their amounts.
 * - Ingredients with the same name but DIFFERENT units must appear
 *   as SEPARATE entries.
 * - `sources` must list every recipe title that contributed,
 *   with duplicates removed.
 * - Sort the final list alphabetically by `ingredientName` (ascending),
 *   then by `unit` for same-name entries with different units.
 * - Amounts in the output must be rounded to 2 decimal places.
 */
export function buildShoppingList(
  recipes: ReadonlyArray<Recipe>
): ShoppingListEntry[] {
  // TODO: implement
  throw new Error("Not implemented");
}

/**
 * REQUIREMENT 4 — Find the quickest recipes under a time budget.
 *
 * - Return recipes whose `prepTimeMinutes` is <= `maxMinutes`.
 * - Sort the result by `prepTimeMinutes` ascending (fastest first).
 * - If `maxMinutes` is negative, throw a `RangeError` with message
 *   "maxMinutes must be >= 0".
 * - Return type must use a generic utility type to make `prepTimeMinutes`
 *   required and surface only { id, title, prepTimeMinutes } per entry.
 *   (Hint: use Pick<Recipe, ...>)
 */
export function quickRecipes(
  recipes: ReadonlyArray<Recipe>,
  maxMinutes: number
): Pick<Recipe, "id" | "title" | "prepTimeMinutes">[] {
  // TODO: implement
  throw new Error("Not implemented");
}
