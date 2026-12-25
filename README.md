# Typed Recipe Book: Ingredients, Dietary Tags & Nutrition Summary

**Difficulty:** Easy

## Scenario

You're building the core logic for a recipe management app. Cooks add typed recipes with branded quantities, the app validates dietary compatibility across all ingredients, and a nutrition summary rolls up per-serving macros and flags any allergens present — the compiler must enforce every ingredient shape, quantity brand, dietary tag variant, and summary field.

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
| Branded types (nominal typing via intersection) | `Grams`, `Millilitres` type definitions + `grams()` / `millilitres()` helpers |
| Discriminated union | `Unit` — discriminated on `kind: "weight" \| "volume" \| "count"` |
| String literal union types | `DietaryTag`, `Allergen` |
| `ReadonlyArray<T>` for immutable collections | `Ingredient.allergens`, `Ingredient.dietaryTags`, `Recipe.ingredients`, `NutritionSummary.*` |
| Generic `Result<T, E>` type | `validateRecipe` return type |
| Utility / structural object types | `Macros`, `Ingredient`, `Recipe`, `NutritionSummary` |
| Runtime narrowing of discriminated union | Inside `summariseRecipe` to extract numeric `amount` from `Unit` |
| Array aggregation (reduce / Set / intersection) | `summariseRecipe` — total macros, allergen dedup, tag intersection |
| Rounding to fixed decimal places | `scaleMacros`, `summariseRecipe` per-serving computation |
| Exhaustive error collection pattern | `validateRecipe` — collects all errors before returning |

## Bonus

Extend NutritionSummary with a `macroRatios` field typed as `Record<keyof Macros, number>` (excluding calories) that expresses protein, carbs, and fat as percentages of total calories per serving — and add a warning if any single macro exceeds 60 % of calories.
