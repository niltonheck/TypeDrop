# Typed Recipe Box: Ingredient Scaling, Dietary Filtering & Shopping List Builder

**Difficulty:** Easy

## Scenario

You're building the core logic for a meal-planning app. Users store recipes with typed ingredients, scale servings up or down, filter recipes by dietary tags, and export a consolidated shopping list — with the compiler enforcing every recipe shape, unit type, dietary label, and list entry.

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

| Skill Exercised | Where in Code |
|---|---|
| Union types (`MeasurementUnit`, `DietaryLabel`) | Type declarations, `Ingredient.unit`, `Recipe.dietaryLabels` |
| `ReadonlyArray` & immutability | `Recipe.ingredients`, `filterByDiet` / `buildShoppingList` params |
| `Omit` utility type | `ScaledRecipe extends Omit<Recipe, "servings">` |
| `Pick` utility type | `quickRecipes` return type `Pick<Recipe, "id" \| "title" \| "prepTimeMinutes">[]` |
| Type narrowing / predicate logic | `filterByDiet` — checking every label is present |
| Interface extension | `ScaledRecipe` re-declares `servings` after `Omit` |
| Typed error throwing | `RangeError` in `scaleRecipe` and `quickRecipes` |
| Aggregation with `Map` or `Record` | `buildShoppingList` — merging by name+unit key |
| `strict: true` compliance | No `any`, all params and returns fully typed |

## Bonus

Add a `suggestMealPlan` function that accepts a calorie budget (number) and a `ReadonlyArray<Recipe & { caloriesPerServing: number }>`, then returns the largest subset of recipes whose total calories fit within the budget — typed so the calorie-enriched recipe shape is enforced without widening to `any`.
