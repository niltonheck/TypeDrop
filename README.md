# Typed Expense Splitter: Group Debts, Settlement Plan & Balance Sheet

**Difficulty:** Easy

## Scenario

You're building the core logic for a group-expense app (think Splitwise lite). Friends log shared expenses, the app tracks who owes whom, and at checkout it produces a minimal settlement plan so everyone knows exactly who pays whom — the compiler must enforce every expense shape, participant role, and balance entry.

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
| Branded / nominal types | `ParticipantId` brand, `pid()` helper |
| Non-empty tuple type | `splitAmong: [ParticipantId, ...ParticipantId[]]` in `Expense` |
| Discriminated union (Result) | `Result<T, E>` with `ok: true/false` discriminant |
| Discriminated union (errors) | `ExpenseError` with `kind` discriminant |
| `ReadonlySet` & `readonly` arrays | `Group.participants` and `Group.expenses` |
| Type narrowing | Inside `addExpense` — checking `result.ok` before accessing `.value` |
| Immutability / no mutation | `addExpense` must return a new `Group` |
| Generic type parameter | `Result<T, E>` generic definition |
| `satisfies` / utility types (optional stretch) | Learner may use `Record` or `Map` in `computeBalances` |
| Greedy algorithm with typed data | `settleUp` — sorting and matching creditors/debtors |

## Bonus

Extend `ExpenseError` with a `SELF_ONLY_SPLIT` variant and reject any expense where `splitAmong` contains only the payer (i.e., the payer splitting a cost solely with themselves).
