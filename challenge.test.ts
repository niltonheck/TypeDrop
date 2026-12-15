// challenge.test.ts
import {
  toUSD,
  addExpense,
  filterByMonth,
  summariseByCategory,
  topOverBudgetCategory,
  type Expense,
  type BudgetCap,
  type CategorySummary,
} from "./challenge";

// ── Mock data ──────────────────────────────────────────────────────────────

const caps: BudgetCap = {
  food:          toUSD(400),
  transport:     toUSD(150),
  housing:       toUSD(1200),
  entertainment: toUSD(100),
  health:        toUSD(200),
  other:         toUSD(80),
};

const e1: Expense = { id: "e1", description: "Groceries",      amount: toUSD(120), category: "food",          date: "2026-12-03" };
const e2: Expense = { id: "e2", description: "Bus pass",       amount: toUSD(60),  category: "transport",     date: "2026-12-05" };
const e3: Expense = { id: "e3", description: "Cinema tickets", amount: toUSD(90),  category: "entertainment", date: "2026-12-10" };
const e4: Expense = { id: "e4", description: "Dinner out",     amount: toUSD(95),  category: "food",          date: "2026-12-14" };
const e5: Expense = { id: "e5", description: "Gym membership", amount: toUSD(55),  category: "health",        date: "2026-12-01" };
const e6: Expense = { id: "e6", description: "Concert",        amount: toUSD(45),  category: "entertainment", date: "2026-12-20" };
// November expense — should be excluded from December summaries
const e7: Expense = { id: "e7", description: "Old groceries",  amount: toUSD(200), category: "food",          date: "2026-11-28" };

const allExpenses: Expense[] = [e1, e2, e3, e4, e5, e6, e7];

// ── Test 1: addExpense does not mutate the original array ──────────────────
const newEntry: Expense = { id: "e8", description: "Taxi", amount: toUSD(25), category: "transport", date: "2026-12-22" };
const extended = addExpense(allExpenses, newEntry);
console.assert(
  extended.length === allExpenses.length + 1,
  `❌ Test 1a: expected length ${allExpenses.length + 1}, got ${extended.length}`
);
console.assert(
  allExpenses.length === 7,
  `❌ Test 1b: original array was mutated (length changed to ${allExpenses.length})`
);
console.log("✅ Test 1 passed: addExpense returns new array without mutation");

// ── Test 2: filterByMonth isolates December expenses ──────────────────────
const decExpenses = filterByMonth(allExpenses, "2026-12");
console.assert(
  decExpenses.length === 6,
  `❌ Test 2: expected 6 December expenses, got ${decExpenses.length}`
);
console.log("✅ Test 2 passed: filterByMonth returns correct December entries");

// ── Test 3: summariseByCategory returns all 6 categories ──────────────────
const summaries: CategorySummary[] = summariseByCategory(decExpenses, caps);
console.assert(
  summaries.length === 6,
  `❌ Test 3a: expected 6 summaries, got ${summaries.length}`
);
// Should be sorted alphabetically: entertainment, food, health, housing, other, transport
console.assert(
  summaries[0].category === "entertainment",
  `❌ Test 3b: first category should be "entertainment", got "${summaries[0].category}"`
);
console.assert(
  summaries[5].category === "transport",
  `❌ Test 3c: last category should be "transport", got "${summaries[5].category}"`
);
console.log("✅ Test 3 passed: summariseByCategory returns all 6 sorted summaries");

// ── Test 4: summary values are correct for entertainment (over budget) ─────
const entSummary = summaries.find(s => s.category === "entertainment")!;
// e3 ($90) + e6 ($45) = $135 spent vs $100 cap → over budget by $35
console.assert(
  entSummary.totalSpent === 135,
  `❌ Test 4a: entertainment totalSpent should be 135, got ${entSummary.totalSpent}`
);
console.assert(
  entSummary.remaining === -35,
  `❌ Test 4b: entertainment remaining should be -35, got ${entSummary.remaining}`
);
console.assert(
  entSummary.isOverBudget === true,
  `❌ Test 4c: entertainment should be over budget`
);
console.assert(
  entSummary.expenseCount === 2,
  `❌ Test 4d: entertainment expenseCount should be 2, got ${entSummary.expenseCount}`
);
console.log("✅ Test 4 passed: entertainment summary values are correct");

// ── Test 5: topOverBudgetCategory returns entertainment ────────────────────
const top = topOverBudgetCategory(summaries);
console.assert(
  top !== null,
  `❌ Test 5a: expected a result, got null`
);
console.assert(
  top?.category === "entertainment",
  `❌ Test 5b: top over-budget category should be "entertainment", got "${top?.category}"`
);
console.log("✅ Test 5 passed: topOverBudgetCategory identifies entertainment");

console.log("\n🎉 All tests passed!");
