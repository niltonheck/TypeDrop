# Typed Expense Tracker: Categorization, Budget Guards & Monthly Summary

**Difficulty:** Easy

## Scenario

You're building the core logic for a personal finance app. Users log typed expense entries with branded amounts, the app enforces per-category budget limits at submission time, and a monthly summary rolls up total spending, per-category breakdowns, and flags any categories that have gone over budget — the compiler must enforce every expense shape, amount brand, category variant, budget rule, and summary field.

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

| Skill | Where in Code |
|---|---|
| Branded / nominal type (`Amount`) | `toAmount` return type, all `Amount` fields |
| Union type (`ExpenseCategory`) | `Expense.category`, `BudgetPolicy` keys, `CategorySummary.category` |
| `Record<K, V>` with exhaustive keys | `BudgetPolicy`, `MonthlySummary.byCategory` |
| Discriminated union (`BudgetCheckResult`) | `checkBudget` return type + narrowing in tests |
| Interface design (`Expense`, `CategorySummary`, `MonthlySummary`) | All three interfaces |
| Type narrowing via `status` discriminant | `checkBudget` implementation + test assertions |
| Utility type (`Record`) with union key | `BudgetPolicy` = `Record<ExpenseCategory, Amount>` |
| Runtime validation / `RangeError` guard | `toAmount` negative-input check |
| Array filtering & aggregation | `buildMonthlySummary` date filtering, reduce/accumulate |
| Exhaustive category initialisation | Zero-filling all categories in `buildMonthlySummary` |
