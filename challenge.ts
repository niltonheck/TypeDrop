// ============================================================
// Typed Recipe Box: Ingredient Scaling, Dietary Tagging & Meal Plan Summary
// ============================================================
// REQUIREMENTS
// ------------
// 1. Brand the primitive `number` type for Grams, Millilitres, and Calories
//    so they cannot be mixed up at the type level.
// 2. Define a `Unit` discriminated union covering at least:
//    "g" | "ml" | "tsp" | "tbsp" | "whole"
//    Each unit must carry its own branded quantity type via a mapped/conditional
//    type called `UnitQuantity<U>`.
// 3. Define an `Ingredient<U extends Unit>` generic type with:
//    - name: string
//    - unit: U
//    - amount: UnitQuantity<U>   ← must use the conditional quantity type
//    - caloriesPerUnit: Calories
// 4. Define a `DietaryTag` union of at least:
//    "vegan" | "vegetarian" | "gluten-free" | "dairy-free" | "nut-free"
// 5. Define a `Recipe` type that holds:
//    - id: string (use a branded string: RecipeId)
//    - name: string
//    - servings: number
//    - ingredients: ReadonlyArray<Ingredient<Unit>>
//    - tags: ReadonlyArray<DietaryTag>
//    - totalCalories: Calories   ← for the base `servings` count
// 6. Implement `scaleRecipe`:
//    - Signature: scaleRecipe(recipe: Recipe, targetServings: number): Recipe
//    - Scales every ingredient's `amount` and `totalCalories` proportionally.
//    - Returns a NEW Recipe (do not mutate).
//    - The returned recipe's `servings` equals `targetServings`.
//    - Throws a TypeError (message of your choice) if `targetServings <= 0`.
// 7. Define a `DayOfWeek` type:
//    "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday"
// 8. Define a `MealSlot` discriminated union with a `meal` discriminant:
//    - { meal: "breakfast"; recipe: Recipe }
//    - { meal: "lunch";     recipe: Recipe }
//    - { meal: "dinner";    recipe: Recipe }
// 9. Define a `WeeklyPlan` as a Record mapping each DayOfWeek to a
//    ReadonlyArray<MealSlot>  (some days may have an empty array).
// 10. Define a `DaySummary` type with:
//     - day: DayOfWeek
//     - totalCalories: Calories
//     - mealsCount: number
//     - ingredientNames: ReadonlyArray<string>   ← deduplicated, sorted A-Z
// 11. Define a `WeeklyPlanSummary` type with:
//     - days: ReadonlyArray<DaySummary>
//     - weeklyTotalCalories: Calories
//     - dietaryTagsCovered: ReadonlyArray<DietaryTag>  ← union of all tags across all recipes, sorted
//     - unmetRequirements: ReadonlyArray<DietaryTag>   ← tags in `requiredTags` NOT in every meal slot
// 12. Implement `summariseWeeklyPlan`:
//     - Signature: summariseWeeklyPlan(plan: WeeklyPlan, requiredTags: ReadonlyArray<DietaryTag>): WeeklyPlanSummary
//     - Builds a DaySummary for each day that has ≥ 1 MealSlot (skip empty days).
//     - weeklyTotalCalories = sum of all DaySummary.totalCalories.
//     - dietaryTagsCovered = every DietaryTag that appears on AT LEAST ONE recipe in the plan.
//     - unmetRequirements = tags from `requiredTags` that do NOT appear on ALL recipes in the plan
//       (i.e. at least one recipe is missing that tag).
// 13. Implement `getIngredientShoppingList`:
//     - Signature: getIngredientShoppingList(plan: WeeklyPlan): ReadonlyArray<string>
//     - Returns a deduplicated, sorted list of ALL ingredient names across the entire plan.

// ── Branded primitives ────────────────────────────────────────────────────────

declare const __brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [__brand]: B };

export type Grams       = Brand<number, "Grams">;
export type Millilitres = Brand<number, "Millilitres">;
export type Calories    = Brand<number, "Calories">;
export type RecipeId    = Brand<string, "RecipeId">;

// TODO (Requirement 1 & 3): helper casts — fill in the bodies
export const grams       = (n: number): Grams       => n as Grams;
export const millilitres = (n: number): Millilitres => n as Millilitres;
export const calories    = (n: number): Calories    => n as Calories;
export const recipeId    = (s: string): RecipeId    => s as RecipeId;

// ── Unit & UnitQuantity ───────────────────────────────────────────────────────

// TODO (Requirement 2): define Unit and UnitQuantity<U extends Unit>
export type Unit = TODO;

export type UnitQuantity<U extends Unit> = TODO;

// ── Ingredient ───────────────────────────────────────────────────────────────

// TODO (Requirement 3): define Ingredient<U extends Unit>
export type Ingredient<U extends Unit> = TODO;

// ── DietaryTag ───────────────────────────────────────────────────────────────

// TODO (Requirement 4): define DietaryTag
export type DietaryTag = TODO;

// ── Recipe ───────────────────────────────────────────────────────────────────

// TODO (Requirement 5): define Recipe
export type Recipe = TODO;

// ── scaleRecipe ───────────────────────────────────────────────────────────────

// TODO (Requirement 6): implement scaleRecipe
export function scaleRecipe(recipe: Recipe, targetServings: number): Recipe {
  throw new Error("Not implemented");
}

// ── DayOfWeek, MealSlot, WeeklyPlan ──────────────────────────────────────────

// TODO (Requirement 7): define DayOfWeek
export type DayOfWeek = TODO;

// TODO (Requirement 8): define MealSlot
export type MealSlot = TODO;

// TODO (Requirement 9): define WeeklyPlan
export type WeeklyPlan = TODO;

// ── DaySummary & WeeklyPlanSummary ────────────────────────────────────────────

// TODO (Requirement 10): define DaySummary
export type DaySummary = TODO;

// TODO (Requirement 11): define WeeklyPlanSummary
export type WeeklyPlanSummary = TODO;

// ── summariseWeeklyPlan ───────────────────────────────────────────────────────

// TODO (Requirement 12): implement summariseWeeklyPlan
export function summariseWeeklyPlan(
  plan: WeeklyPlan,
  requiredTags: ReadonlyArray<DietaryTag>
): WeeklyPlanSummary {
  throw new Error("Not implemented");
}

// ── getIngredientShoppingList ─────────────────────────────────────────────────

// TODO (Requirement 13): implement getIngredientShoppingList
export function getIngredientShoppingList(plan: WeeklyPlan): ReadonlyArray<string> {
  throw new Error("Not implemented");
}
