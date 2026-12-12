// ============================================================
// Typed Recipe Box: Ingredient Scaling, Dietary Tags & Shopping List
// ============================================================
// Difficulty: Easy | Date: 2026-12-12
// ============================================================

// ── 1. Unit & Tag Vocabulary ─────────────────────────────────

/**
 * All supported measurement units.
 * Requirements:
 *   [R1] The Unit type must be a union of exactly these string literals:
 *        "g" | "kg" | "ml" | "l" | "tsp" | "tbsp" | "cup" | "piece"
 */
export type Unit = TODO; // R1

/**
 * Dietary classification tags.
 * Requirements:
 *   [R2] The DietaryTag type must be a union of exactly these string literals:
 *        "vegan" | "vegetarian" | "gluten-free" | "dairy-free" | "nut-free"
 */
export type DietaryTag = TODO; // R2

// ── 2. Core Data Shapes ──────────────────────────────────────

/**
 * A single ingredient line in a recipe.
 * Requirements:
 *   [R3] name    — non-empty string identifying the ingredient
 *   [R3] amount  — positive number (runtime enforcement not required)
 *   [R3] unit    — must use the Unit type
 */
export interface Ingredient {
  // TODO: fill in fields per R3
}

/**
 * A complete recipe.
 * Requirements:
 *   [R4] id           — unique string identifier
 *   [R4] title        — display name
 *   [R4] servings     — positive integer (number of people it feeds as written)
 *   [R4] ingredients  — array of Ingredient
 *   [R4] tags         — array of DietaryTag (may be empty)
 */
export interface Recipe {
  // TODO: fill in fields per R4
}

// ── 3. Scaled Ingredient ─────────────────────────────────────

/**
 * An ingredient after scaling to a target serving count.
 * Requirements:
 *   [R5] Extend Ingredient (all original fields must be present)
 *   [R5] Add a scaledAmount: number field — the new quantity after scaling
 */
export interface ScaledIngredient extends TODO {
  // TODO: add scaledAmount per R5
}

// ── 4. Shopping List Entry ───────────────────────────────────

/**
 * One line in a consolidated shopping list, possibly merged from
 * multiple recipes that share the same ingredient name + unit pair.
 *
 * Requirements:
 *   [R6] name        — ingredient name
 *   [R6] unit        — the Unit for this entry
 *   [R6] totalAmount — sum of scaled amounts across all recipes
 *   [R6] recipeIds   — array of recipe IDs that contributed to this entry
 */
export interface ShoppingListEntry {
  // TODO: fill in fields per R6
}

// ── 5. Functions ─────────────────────────────────────────────

/**
 * Scale a recipe's ingredients to a new serving count.
 *
 * Requirements:
 *   [R7]  Return an array of ScaledIngredient — one per ingredient in the recipe.
 *   [R7]  scaledAmount = (ingredient.amount / recipe.servings) * targetServings
 *   [R7]  All other ingredient fields must be preserved unchanged.
 *   [R8]  If targetServings <= 0, throw an Error with the message:
 *         "targetServings must be a positive number"
 */
export function scaleRecipe(
  recipe: Recipe,
  targetServings: number
): ScaledIngredient[] {
  // TODO
}

/**
 * Filter recipes by one or more dietary tags.
 *
 * Requirements:
 *   [R9]  Return only recipes whose tags array includes ALL of the
 *         provided filterTags (logical AND, not OR).
 *   [R10] If filterTags is empty, return all recipes unchanged.
 */
export function filterByDiet(
  recipes: Recipe[],
  filterTags: DietaryTag[]
): Recipe[] {
  // TODO
}

/**
 * Build a consolidated shopping list from multiple recipes,
 * each scaled to its own target serving count.
 *
 * Requirements:
 *   [R11] Accept an array of { recipe: Recipe; targetServings: number } pairs.
 *   [R12] For each recipe, scale its ingredients using scaleRecipe.
 *   [R13] Merge entries that share the same name AND unit by summing
 *         their scaledAmounts and combining their recipeIds arrays
 *         (no duplicate recipe IDs in recipeIds for a single entry).
 *   [R14] Return an array of ShoppingListEntry sorted alphabetically by name.
 *   [R15] If any targetServings value is invalid, let scaleRecipe throw naturally.
 */
export function buildShoppingList(
  requests: Array<{ recipe: Recipe; targetServings: number }>
): ShoppingListEntry[] {
  // TODO
}

/**
 * Summarise which dietary tags are shared by ALL recipes in the array.
 *
 * Requirements:
 *   [R16] Return a DietaryTag[] containing only tags present in every recipe.
 *   [R17] If the input array is empty, return [].
 *   [R18] Tag order in the result does not matter.
 */
export function commonDietaryTags(recipes: Recipe[]): DietaryTag[] {
  // TODO
}

// ── Helper (do not modify) ───────────────────────────────────
type TODO = never; // Replace with your real types
