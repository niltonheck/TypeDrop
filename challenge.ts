// ============================================================
// Typed Expense Tracker: Categorization, Budget Guards & Monthly Summary
// ============================================================
// REQUIREMENTS
// 1. Define a branded `Amount` type (number branded as "Amount") so raw
//    numbers cannot be passed where a monetary value is expected.
// 2. Define the `ExpenseCategory` union covering exactly these variants:
//    "food" | "transport" | "utilities" | "entertainment" | "health" | "other"
// 3. Define an `Expense` interface with fields:
//    - id: string
//    - description: string
//    - category: ExpenseCategory
//    - amount: Amount
//    - date: string   // ISO date string "YYYY-MM-DD"
// 4. Define a `BudgetPolicy` type as a Record mapping every ExpenseCategory
//    to an Amount (all categories must be present — no optional keys).
// 5. Define a `BudgetCheckResult` discriminated union:
//    - { status: "ok";      expense: Expense; remaining: Amount }
//    - { status: "over";    expense: Expense; overage: Amount  }
// 6. Implement `toAmount(n: number): Amount`
//    - Rounds to 2 decimal places and returns a branded Amount.
//    - Throws a RangeError if n is negative.
// 7. Implement `checkBudget(expense: Expense, spent: Amount, policy: BudgetPolicy): BudgetCheckResult`
//    - Looks up the category limit from policy.
//    - `spent` is the total already spent in that category BEFORE this expense.
//    - If (spent + expense.amount) <= limit → return "ok" with remaining = limit - (spent + expense.amount)
//    - Otherwise                            → return "over" with overage = (spent + expense.amount) - limit
// 8. Define a `CategorySummary` interface:
//    - category: ExpenseCategory
//    - total: Amount
//    - count: number
//    - overBudget: boolean
// 9. Define a `MonthlySummary` interface:
//    - month: string               // "YYYY-MM"
//    - grandTotal: Amount
//    - byCategory: Record<ExpenseCategory, CategorySummary>
//    - overBudgetCategories: ExpenseCategory[]
// 10. Implement `buildMonthlySummary(expenses: Expense[], policy: BudgetPolicy, month: string): MonthlySummary`
//    - Only include expenses whose `date` starts with `month` ("YYYY-MM").
//    - Compute grandTotal across all matching expenses.
//    - Build a CategorySummary for every ExpenseCategory (even those with 0 expenses:
//      total = toAmount(0), count = 0, overBudget = false).
//    - A category is overBudget when its total exceeds the policy limit.
//    - overBudgetCategories lists every category where overBudget is true (any order).

// ── Branded primitive ────────────────────────────────────────
export type Amount = number & { readonly __brand: "Amount" };

// ── Category union ───────────────────────────────────────────
export type ExpenseCategory = TODO; // replace TODO

// ── Core interfaces ──────────────────────────────────────────
export interface Expense {
  // TODO: fill in fields per requirement 3
}

export type BudgetPolicy = TODO; // replace TODO

// ── Discriminated union ──────────────────────────────────────
export type BudgetCheckResult = TODO; // replace TODO

// ── CategorySummary & MonthlySummary ─────────────────────────
export interface CategorySummary {
  // TODO: fill in fields per requirement 8
}

export interface MonthlySummary {
  // TODO: fill in fields per requirement 9
}

// ── Functions ────────────────────────────────────────────────

/**
 * Converts a plain number to a branded Amount.
 * Throws RangeError for negative values.
 */
export function toAmount(n: number): Amount {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Checks whether adding this expense would exceed the category budget.
 * `spent` = total already spent in this category before this expense.
 */
export function checkBudget(
  expense: Expense,
  spent: Amount,
  policy: BudgetPolicy
): BudgetCheckResult {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Builds a monthly summary for all expenses whose date starts with `month`.
 */
export function buildMonthlySummary(
  expenses: Expense[],
  policy: BudgetPolicy,
  month: string
): MonthlySummary {
  // TODO
  throw new Error("Not implemented");
}
