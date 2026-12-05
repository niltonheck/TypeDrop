# Typed Recipe Box: Ingredient Scaling, Diet Filtering & Shopping List

**Difficulty:** Easy

## Scenario

You're building the core logic for a recipe management app. Home cooks store recipes with typed ingredients and dietary tags, scale servings up or down, filter their recipe box by diet, and export a consolidated shopping list — the compiler must enforce every ingredient shape, scaling calculation, filter predicate, and list entry.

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

| Skill exercised | Where in the code |
|---|---|
| Union types (`Unit`, `DietTag`) | Type definitions at top of file |
| Interface design (`Ingredient`, `Recipe`) | Core domain types |
| Type alias / semantic alias (`ShoppingListEntry`) | `ShoppingListEntry = Ingredient` |
| Generic built-in (`Map<string, ShoppingListEntry>`) | `ShoppingList` type & `buildShoppingList` |
| Template literal types (compound map key) | `buildShoppingList` key construction |
| Immutability / spread without mutation | `scaleRecipe` implementation |
| Array higher-order functions (`map`, `filter`, `every`) | `scaleRecipe`, `filterRecipes` |
| `RangeError` typed error throwing | `scaleRecipe` guard |
| Sorting with multi-key comparator | `formatShoppingList` |

## Bonus

Add a `convertUnit` helper that converts between compatible units (e.g. `g` → `kg`, `ml` → `l`) and use it in `buildShoppingList` to merge entries that are equivalent after conversion.
