// ============================================================
// Typed Expense Tracker: Categorization, Budget Caps & Monthly Summary
// ============================================================
// REQUIREMENTS
// 1. Define a branded type `USD` (number branded with "USD") for all monetary values.
// 2. Define a union type `ExpenseCategory` with exactly these members:
//    "food" | "transport" | "housing" | "entertainment" | "health" | "other"
// 3. Define an `Expense` interface with fields:
//    - id: string
//    - description: string
//    - amount: USD
//    - category: ExpenseCategory
//    - date: string  (ISO date, e.g. "2026-12-03")
// 4. Define a `BudgetCap` type as a Record mapping every ExpenseCategory to a USD value.
//    (All categories must be present — no optional keys allowed.)
// 5. Define a `CategorySummary` interface with fields:
//    - category: ExpenseCategory
//    - totalSpent: USD
//    - budgetCap: USD
//    - remaining: USD          (budgetCap − totalSpent; may be negative if over budget)
//    - isOverBudget: boolean
//    - expenseCount: number
// 6. Implement `toUSD(value: number): USD`
//    A tiny helper that brands a plain number as USD.
// 7. Implement `addExpense(expenses: Expense[], entry: Expense): Expense[]`
//    Returns a NEW array with `entry` appended (do not mutate the original).
// 8. Implement `filterByMonth(expenses: Expense[], yearMonth: string): Expense[]`
//    `yearMonth` is in "YYYY-MM" format.
//    Returns only the expenses whose `date` starts with that prefix.
// 9. Implement `summariseByCategory(expenses: Expense[], caps: BudgetCap): CategorySummary[]`
//    - Considers ONLY the provided expenses (caller is responsible for pre-filtering by month).
//    - Returns one `CategorySummary` per ExpenseCategory (all 6 must appear in the result).
//    - Categories with zero expenses still appear, with totalSpent = 0.
//    - Sort the result alphabetically by category name.
// 10. Implement `topOverBudgetCategory(summaries: CategorySummary[]): CategorySummary | null`
//    Returns the summary with the largest overspend (totalSpent − budgetCap) among
//    categories where isOverBudget === true, or null if none are over budget.
// ============================================================

// --- Branded type ---
type USD = number & { readonly __brand: "USD" };

// --- TODO 1: implement toUSD ---
export function toUSD(value: number): USD {
  // TODO
  throw new Error("Not implemented");
}

// --- TODO 2: define ExpenseCategory ---
export type ExpenseCategory = never; // TODO: replace with the correct union

// --- TODO 3: define Expense ---
export interface Expense {
  // TODO
}

// --- TODO 4: define BudgetCap ---
export type BudgetCap = unknown; // TODO: replace with the correct Record type

// --- TODO 5: define CategorySummary ---
export interface CategorySummary {
  // TODO
}

// --- TODO 6: implement addExpense ---
export function addExpense(expenses: Expense[], entry: Expense): Expense[] {
  // TODO
  throw new Error("Not implemented");
}

// --- TODO 7: implement filterByMonth ---
export function filterByMonth(expenses: Expense[], yearMonth: string): Expense[] {
  // TODO
  throw new Error("Not implemented");
}

// --- TODO 8: implement summariseByCategory ---
export function summariseByCategory(
  expenses: Expense[],
  caps: BudgetCap
): CategorySummary[] {
  // TODO
  throw new Error("Not implemented");
}

// --- TODO 9: implement topOverBudgetCategory ---
export function topOverBudgetCategory(
  summaries: CategorySummary[]
): CategorySummary | null {
  // TODO
  throw new Error("Not implemented");
}
