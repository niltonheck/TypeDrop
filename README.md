# Typed Book Club: Reading List, Progress Tracking & Member Stats

**Difficulty:** Easy

## Scenario

You're building the core logic for a book club app. Members add typed books to a shared reading list, log their personal reading progress, and the app surfaces per-member stats — the compiler must enforce every book status variant, page count brand, progress entry shape, and stat field.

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
| Branded / nominal types | `PageCount` brand via `unique symbol`; `toPageCount` runtime guard |
| Discriminated unions | `BookStatus` with `kind` discriminant across three variants |
| Type narrowing | `updateStatus` must narrow `book.status.kind` to detect "finished" |
| Utility / spread patterns | `updateStatus` returns a new `Book` via spread — no mutation |
| Mapped / structured types | `Book`, `ProgressEntry`, `MemberStats` with precise field types |
| Array aggregation (reduce / filter) | `computeStats` groups latest entry per book, sums, averages |
| Runtime validation + typed throws | `toPageCount` (RangeError), `addBook` (duplicate), `logProgress` (ordering) |
| `satisfies` / const correctness | Test harness uses typed literals checked against union variants |

## Bonus

Extend `computeStats` to also return a `readingStreak` field: the longest consecutive-day streak of progress entries logged by this member across any books.
