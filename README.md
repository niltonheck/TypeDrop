# Typed Recipe Box: Ingredient Scaling, Dietary Tagging & Meal Plan Summary

**Difficulty:** Medium

## Scenario

You're building the core logic for a meal-planning app. Cooks author typed recipes with branded quantities, tag them with dietary labels, scale servings up or down at runtime, and the app assembles a weekly meal plan whose summary rolls up total calories, flags any unmet dietary requirements, and surfaces per-day ingredient lists — the compiler must enforce every ingredient shape, dietary tag variant, quantity brand, scaling result, and summary field.

## How to solve

1. Open `challenge.ts`
2. Implement the types and functions marked with `TODO`
3. Verify your solution using one of the methods below

### In CodeSandbox (recommended)

1. Click the **Open Devtool** icon in the top-right corner (or press `Ctrl + \``)
2. In the Devtools panel, click **Type Check + Run Tests** to validate your solution
3. For `console.log` output and assertion results, open your **browser DevTools** (`F12` > Console tab)

### Locally

```bash
npm install
npm test    # runs tsc --noEmit && tsx challenge.test.ts
```

## Evaluation Checklist

| Skill | Where in code |
|---|---|
| Branded primitive types (`Grams`, `Millilitres`, `Calories`, `RecipeId`) | `Brand<T,B>` declarations; used in `Ingredient`, `Recipe`, `DaySummary` |
| Conditional type (`UnitQuantity<U>`) mapping a discriminated union to branded quantities | `UnitQuantity` definition; `Ingredient<U>.amount` field |
| Generic type with constrained type parameter (`Ingredient<U extends Unit>`) | `Ingredient<U>` definition |
| Discriminated union (`MealSlot` on `meal` discriminant) | `MealSlot` definition; consumed in `summariseWeeklyPlan` |
| `Record<K, V>` with a string-literal key union (`WeeklyPlan`) | `WeeklyPlan` type definition |
| `ReadonlyArray` throughout to prevent mutation | `Recipe.ingredients`, `Recipe.tags`, `WeeklyPlan` values, `DaySummary`, `WeeklyPlanSummary` |
| Proportional scaling logic with branded number arithmetic | `scaleRecipe` implementation |
| Single-pass aggregation with `Set`/deduplication and sort | `summariseWeeklyPlan` → `ingredientNames`; `getIngredientShoppingList` |
| Exhaustive tag coverage check across a collection | `unmetRequirements` logic in `summariseWeeklyPlan` |
| `satisfies` or type-safe object construction | `WeeklyPlan` mock data in tests; `Recipe` literals |

## Bonus

Extend `WeeklyPlanSummary` with a `mostCaloricDay` field typed as `DaySummary | null` and populate it in `summariseWeeklyPlan` without casting.
