# Typed Recipe Box: Ingredient Scaling, Dietary Tags & Shopping List

**Difficulty:** Easy

## Scenario

You're building the core logic for a recipe management app. Cooks store typed recipes with ingredients and dietary tags, scale servings up or down, and generate a consolidated shopping list — the compiler must enforce every ingredient unit, dietary tag variant, and scaled quantity.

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
| Union type literals (`Unit`, `DietaryTag`) | R1, R2 — type aliases |
| Interface design with typed fields | R3, R4 — `Ingredient`, `Recipe` |
| Interface extension (`extends`) | R5 — `ScaledIngredient extends Ingredient` |
| Typed function signatures (no `any`) | All four exported functions |
| Generic / structural array typing | `ingredients: Ingredient[]`, `tags: DietaryTag[]`, `requests: Array<{…}>` |
| Runtime narrowing / guard (throw on invalid input) | R8 — `scaleRecipe` guard |
| Array methods: `filter`, `every`, `includes` | R9–R10 `filterByDiet`, R16–R17 `commonDietaryTags` |
| `Map` or object-keyed aggregation | R13 — merge by name+unit key in `buildShoppingList` |
| Alphabetical sort | R14 — `buildShoppingList` return |
| `satisfies` or `const` typed literals (optional stretch) | Mock data in test harness |

## Bonus

As a stretch goal, add a `scaleAndTag` function that accepts a `targetServings` and returns a mapped type `Record<DietaryTag, ScaledIngredient[]>` grouping the scaled ingredients by each of the recipe's tags (ingredients appear under every tag the recipe owns).
