# Typed Expense Tracker: Categorization, Budget Caps & Monthly Summary

**Difficulty:** Easy

## Scenario

You're building the core logic for a personal finance app. Users log typed expense entries across predefined categories, each category carries a monthly budget cap, and the app surfaces a per-category summary — the compiler must enforce every expense shape, category variant, currency amount brand, and summary field.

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

| Skill Exercised | Where in the Code |
|---|---|
| Branded / nominal types (`USD`) | `type USD`, `toUSD()`, all monetary fields |
| Union types (`ExpenseCategory`) | `type ExpenseCategory`, `Expense.category` |
| `Record<K, V>` with exhaustive keys | `BudgetCap` — all 6 categories required |
| Interface design (`Expense`, `CategorySummary`) | Both interface stubs |
| Immutability discipline | `addExpense` must return new array |
| String prefix filtering | `filterByMonth` using `date.startsWith` |
| `reduce` / aggregation | `summariseByCategory` grouping loop |
| Exhaustive iteration over a union | All 6 categories must appear in summaries |
| Sorting with `localeCompare` | Alphabetical sort in `summariseByCategory` |
| Null-returning search | `topOverBudgetCategory` returns `T \| null` |

## Bonus

Extend `summariseByCategory` to accept an optional `sortBy: "alpha" | "overspend"` parameter — when `"overspend"` is passed, sort categories from most over-budget to least (under-budget categories come last, sorted alphabetically among themselves).
