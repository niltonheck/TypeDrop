// ============================================================
// Typed Recipe Box: Ingredients, Scaling & Shopping List
// ============================================================
// REQUIREMENTS
// 1. Define branded types for `IngredientName` and `ServingCount`.
// 2. Define a union type `Unit` covering all supported measurement
//    units: "g" | "kg" | "ml" | "l" | "tsp" | "tbsp" | "cup" | "piece".
// 3. Define `Ingredient` with a branded name, a numeric quantity,
//    and a Unit.
// 4. Define `Recipe` with a branded name (`RecipeName`), a
//    `ServingCount` (branded), and a readonly tuple/array of
//    `Ingredient`.
// 5. Implement `scaleRecipe(recipe, targetServings)` — returns a
//    new Recipe whose ingredient quantities are proportionally
//    adjusted to `targetServings`. The returned recipe's
//    `servings` field must equal `targetServings`.
// 6. Define `ShoppingListEntry` — an Ingredient plus an
//    `incompatibleUnits` boolean flag that is `true` when the
//    same ingredient name appeared with more than one distinct
//    Unit across the merged recipes.
// 7. Implement `buildShoppingList(recipes)` — merges all
//    ingredients from every recipe into a flat list, summing
//    quantities for entries that share the same name AND unit,
//    and setting `incompatibleUnits: true` when the same name
//    appears under different units.
// ============================================================

// ----------------------------------------------------------
// § 1  Branded primitives
// ----------------------------------------------------------

/** Branded string for ingredient names (case-sensitive). */
export type IngredientName = string & { readonly __brand: "IngredientName" };

/** Branded string for recipe names. */
export type RecipeName = string & { readonly __brand: "RecipeName" };

/** Branded positive integer for serving counts. */
export type ServingCount = number & { readonly __brand: "ServingCount" };

// Helper constructors — implement these (no `any`, no `as`).
export function ingredientName(raw: string): IngredientName {
  // TODO: validate non-empty, then return branded value
  throw new Error("Not implemented");
}

export function recipeName(raw: string): RecipeName {
  // TODO: validate non-empty, then return branded value
  throw new Error("Not implemented");
}

export function servingCount(raw: number): ServingCount {
  // TODO: validate positive integer, then return branded value
  throw new Error("Not implemented");
}

// ----------------------------------------------------------
// § 2  Unit union
// ----------------------------------------------------------

/** All supported measurement units. */
export type Unit = "g" | "kg" | "ml" | "l" | "tsp" | "tbsp" | "cup" | "piece";

// ----------------------------------------------------------
// § 3 & 4  Core domain types
// ----------------------------------------------------------

export interface Ingredient {
  readonly name: IngredientName;
  readonly quantity: number;
  readonly unit: Unit;
}

export interface Recipe {
  readonly name: RecipeName;
  readonly servings: ServingCount;
  readonly ingredients: readonly Ingredient[];
}

// ----------------------------------------------------------
// § 5  scaleRecipe
// ----------------------------------------------------------

/**
 * Returns a **new** Recipe with ingredient quantities scaled
 * proportionally from `recipe.servings` to `targetServings`.
 *
 * Requirements:
 * - The returned recipe's `servings` must equal `targetServings`.
 * - Quantities should be rounded to 4 decimal places to avoid
 *   floating-point noise.
 * - The original recipe must not be mutated.
 */
export function scaleRecipe(
  recipe: Recipe,
  targetServings: ServingCount
): Recipe {
  // TODO
  throw new Error("Not implemented");
}

// ----------------------------------------------------------
// § 6  ShoppingListEntry
// ----------------------------------------------------------

/**
 * An ingredient entry in the merged shopping list.
 * `incompatibleUnits` is `true` when the same ingredient name
 * was found under more than one distinct Unit across all recipes.
 */
export interface ShoppingListEntry extends Ingredient {
  readonly incompatibleUnits: boolean;
}

// ----------------------------------------------------------
// § 7  buildShoppingList
// ----------------------------------------------------------

/**
 * Merges ingredients from all supplied recipes into a shopping list.
 *
 * Requirements:
 * - Entries with the same `name` **and** `unit` are summed.
 * - If the same `name` appears under different units, ALL entries
 *   for that name must have `incompatibleUnits: true`.
 * - Entries are returned sorted alphabetically by `name`, then by
 *   `unit` (lexicographic) for stable output.
 * - An empty array of recipes must return an empty list.
 */
export function buildShoppingList(recipes: readonly Recipe[]): ShoppingListEntry[] {
  // TODO
  throw new Error("Not implemented");
}
