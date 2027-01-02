# Typed Recipe Box: Ingredients, Scaling & Shopping List

**Difficulty:** Easy

## Scenario

You're building the core logic for a recipe management app (think Yummly or Paprika). Recipes carry typed ingredient lists with branded units, a scaling function adjusts quantities for a target serving count, and a shopping-list builder merges ingredients across multiple recipes — consolidating duplicates and flagging any items with incompatible units.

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
| Branded primitive types | `IngredientName`, `RecipeName`, `ServingCount` type definitions |
| Brand constructor functions (runtime validation) | `ingredientName()`, `recipeName()`, `servingCount()` |
| Union types | `Unit` — `"g" \| "kg" \| "ml" \| ...` |
| `readonly` arrays & interface fields | `Recipe.ingredients`, `Ingredient`, `ShoppingListEntry` |
| Interface extension | `ShoppingListEntry extends Ingredient` |
| Generic-free typed aggregation with `Map` | `buildShoppingList` — keyed accumulator maps |
| Immutability discipline | `scaleRecipe` must not mutate input |
| Discriminated / structural typing | Compiler enforces `unit` is always a valid `Unit` member |
| `strict: true` compliance (no `any`, no `as`) | All stubs and implementations |

## Bonus

Extend Unit with a `normalise(ingredient: Ingredient): Ingredient` function that converts between compatible metric units (e.g. 1000 ml → 1 l, 1000 g → 1 kg) so that buildShoppingList can merge entries that are metrically equivalent.
