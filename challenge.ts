// ============================================================
// Typed Recipe Book: Ingredients, Dietary Tags & Nutrition Summary
// ============================================================
// REQUIREMENTS
// 1. Define branded types for `Grams` and `Millilitres` (numeric brands).
// 2. Define a `Unit` discriminated union: { kind: "weight"; amount: Grams }
//    | { kind: "volume"; amount: Millilitres } | { kind: "count"; amount: number }
// 3. Define `DietaryTag` as a union of string literals:
//    "vegan" | "vegetarian" | "gluten-free" | "dairy-free" | "nut-free"
// 4. Define `Allergen` as a union of string literals:
//    "gluten" | "dairy" | "nuts" | "eggs" | "soy" | "shellfish"
// 5. Define `Macros` with fields: calories, protein, carbs, fat — all number.
// 6. Define `Ingredient` with fields:
//      name: string
//      unit: Unit
//      macrosPerUnit: Macros      ← macros for ONE unit (1 g / 1 ml / 1 count)
//      allergens: ReadonlyArray<Allergen>
//      dietaryTags: ReadonlyArray<DietaryTag>
// 7. Define `Recipe` with fields:
//      title: string
//      servings: number           ← must be ≥ 1 (enforced at runtime in helpers)
//      ingredients: ReadonlyArray<{ ingredient: Ingredient; quantity: Unit }>
//    NOTE: quantity.kind must match ingredient.unit.kind (enforced at runtime).
// 8. Define `NutritionSummary` with fields:
//      recipeTitle: string
//      perServing: Macros
//      totalAllergens: ReadonlyArray<Allergen>   ← deduplicated, sorted
//      compatibleTags: ReadonlyArray<DietaryTag> ← tags shared by ALL ingredients
//      warnings: ReadonlyArray<string>           ← see rules below
// ----------------------------------------------------------------
// IMPLEMENT the following three functions:
// ----------------------------------------------------------------

// --- Branded helpers (implement these) ---

/** Wrap a plain number as Grams */
export function grams(value: number): Grams {
  // TODO: return branded value
  throw new Error("Not implemented");
}

/** Wrap a plain number as Millilitres */
export function millilitres(value: number): Millilitres {
  // TODO: return branded value
  throw new Error("Not implemented");
}

// ----------------------------------------------------------------
// FUNCTION 1 — scaleMacros
// ----------------------------------------------------------------
// Multiply every macro field by `factor` and return a new Macros object.
// All values must be rounded to 2 decimal places.
export function scaleMacros(macros: Macros, factor: number): Macros {
  // TODO
  throw new Error("Not implemented");
}

// ----------------------------------------------------------------
// FUNCTION 2 — validateRecipe
// ----------------------------------------------------------------
// Return a `Result<Recipe, string[]>` where:
//   • ok: true  → { ok: true;  value: Recipe }
//   • ok: false → { ok: false; errors: string[] }
//
// Validation rules (collect ALL errors before returning):
//   a) recipe.servings must be ≥ 1
//      → error: "servings must be at least 1"
//   b) recipe.ingredients must not be empty
//      → error: "recipe must have at least one ingredient"
//   c) For each ingredient entry, quantity.kind must equal ingredient.unit.kind
//      → error: `"${ingredient.name}: quantity kind '${quantity.kind}' does not match unit kind '${ingredient.unit.kind}'"`
//   d) For each ingredient entry, the numeric amount in quantity must be > 0
//      → error: `"${ingredient.name}: quantity amount must be greater than 0"`
export function validateRecipe(recipe: Recipe): Result<Recipe, string[]> {
  // TODO
  throw new Error("Not implemented");
}

// ----------------------------------------------------------------
// FUNCTION 3 — summariseRecipe
// ----------------------------------------------------------------
// Given a VALID Recipe, compute a NutritionSummary.
//
// Rules:
//   • Total macros = sum of (macrosPerUnit × quantity.amount) for every ingredient
//   • perServing   = totalMacros divided by recipe.servings (round each field to 2 dp)
//   • totalAllergens = deduplicated union of all ingredient allergens, sorted A→Z
//   • compatibleTags = intersection of dietaryTags across ALL ingredients
//     (a tag only appears if EVERY ingredient carries it; empty array if none qualify)
//   • warnings:
//       - If perServing.calories > 800  → "High calorie meal per serving"
//       - If perServing.fat > 30        → "High fat content per serving"
//       - If totalAllergens.length > 3  → "Contains more than 3 allergen types"
//       - If compatibleTags.length === 0 → "No common dietary tags across ingredients"
export function summariseRecipe(recipe: Recipe): NutritionSummary {
  // TODO
  throw new Error("Not implemented");
}

// ================================================================
// TYPE DEFINITIONS — fill these in (replace the `never` stubs)
// ================================================================

export type Grams = never; // TODO: branded number
export type Millilitres = never; // TODO: branded number

export type Unit = never; // TODO: discriminated union

export type DietaryTag = never; // TODO: string literal union

export type Allergen = never; // TODO: string literal union

export type Macros = never; // TODO: object type

export type Ingredient = never; // TODO: object type

export type Recipe = never; // TODO: object type

export type NutritionSummary = never; // TODO: object type

export type Result<T, E> = { ok: true; value: T } | { ok: false; errors: E };
