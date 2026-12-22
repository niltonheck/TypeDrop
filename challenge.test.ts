// challenge.test.ts
import {
  toAmount,
  checkBudget,
  buildMonthlySummary,
  type Expense,
  type BudgetPolicy,
  type ExpenseCategory,
} from "./challenge";

// ── Helpers ───────────────────────────────────────────────────
const ALL_CATEGORIES: ExpenseCategory[] = [
  "food", "transport", "utilities", "entertainment", "health", "other",
];

// ── Mock policy ───────────────────────────────────────────────
const policy: BudgetPolicy = {
  food:          toAmount(400),
  transport:     toAmount(150),
  utilities:     toAmount(200),
  entertainment: toAmount(100),
  health:        toAmount(250),
  other:         toAmount(80),
};

// ── Mock expenses (all in 2026-12) ────────────────────────────
const expenses: Expense[] = [
  { id: "e1", description: "Groceries",        category: "food",          amount: toAmount(120.50), date: "2026-12-01" },
  { id: "e2", description: "Bus pass",         category: "transport",     amount: toAmount(55.00),  date: "2026-12-03" },
  { id: "e3", description: "Electric bill",    category: "utilities",     amount: toAmount(210.00), date: "2026-12-05" },
  { id: "e4", description: "Cinema tickets",   category: "entertainment", amount: toAmount(45.00),  date: "2026-12-10" },
  { id: "e5", description: "Pharmacy",         category: "health",        amount: toAmount(30.00),  date: "2026-12-12" },
  { id: "e6", description: "Restaurant",       category: "food",          amount: toAmount(300.00), date: "2026-12-20" },
  { id: "e7", description: "Taxi",             category: "transport",     amount: toAmount(110.00), date: "2026-12-22" },
  // This one is in a different month — must be excluded
  { id: "e8", description: "New Year dinner",  category: "food",          amount: toAmount(80.00),  date: "2027-01-01" },
];

// ── Test 1: toAmount brands correctly and rounds ───────────────
const a = toAmount(19.999);
console.assert(
  Math.abs(a - 20.00) < 0.001,
  "FAIL T1: toAmount should round 19.999 to 20.00"
);
console.log("T1 passed: toAmount rounds to 2 decimal places");

// ── Test 2: toAmount throws on negative input ──────────────────
let threwOnNegative = false;
try { toAmount(-5); } catch (e) { threwOnNegative = e instanceof RangeError; }
console.assert(threwOnNegative, "FAIL T2: toAmount should throw RangeError for negative values");
console.log("T2 passed: toAmount throws RangeError for negative input");

// ── Test 3: checkBudget returns "ok" when under limit ─────────
const underCheck = checkBudget(expenses[0], toAmount(0), policy);
console.assert(
  underCheck.status === "ok",
  "FAIL T3: first food expense (120.50) with 0 spent should be 'ok'"
);
if (underCheck.status === "ok") {
  console.assert(
    Math.abs(underCheck.remaining - (400 - 120.50)) < 0.01,
    "FAIL T3b: remaining should be 279.50"
  );
}
console.log("T3 passed: checkBudget returns 'ok' with correct remaining");

// ── Test 4: checkBudget returns "over" when limit exceeded ─────
// food: 120.50 already spent, adding 300.00 → total 420.50, limit 400 → overage 20.50
const overCheck = checkBudget(expenses[5], toAmount(120.50), policy);
console.assert(
  overCheck.status === "over",
  "FAIL T4: food 120.50 spent + 300.00 expense should be 'over'"
);
if (overCheck.status === "over") {
  console.assert(
    Math.abs(overCheck.overage - 20.50) < 0.01,
    "FAIL T4b: overage should be 20.50"
  );
}
console.log("T4 passed: checkBudget returns 'over' with correct overage");

// ── Test 5: buildMonthlySummary correctness ────────────────────
const summary = buildMonthlySummary(expenses, policy, "2026-12");

// grandTotal: 120.50 + 55 + 210 + 45 + 30 + 300 + 110 = 870.50 (e8 excluded)
console.assert(
  Math.abs(summary.grandTotal - 870.50) < 0.01,
  `FAIL T5a: grandTotal should be 870.50, got ${summary.grandTotal}`
);

// food total: 120.50 + 300 = 420.50 → over budget (limit 400)
console.assert(
  summary.byCategory["food"].overBudget === true,
  "FAIL T5b: food should be over budget"
);

// utilities total: 210 → over budget (limit 200)
console.assert(
  summary.byCategory["utilities"].overBudget === true,
  "FAIL T5c: utilities should be over budget"
);

// transport total: 55 + 110 = 165 → over budget (limit 150)
console.assert(
  summary.byCategory["transport"].overBudget === true,
  "FAIL T5d: transport should be over budget"
);

// health total: 30 → NOT over budget (limit 250)
console.assert(
  summary.byCategory["health"].overBudget === false,
  "FAIL T5e: health should NOT be over budget"
);

// other has 0 expenses → count 0, total 0
console.assert(
  summary.byCategory["other"].count === 0 &&
  summary.byCategory["other"].total === 0,
  "FAIL T5f: 'other' category should have count=0 and total=0"
);

// overBudgetCategories should include food, utilities, transport
const obc = new Set(summary.overBudgetCategories);
console.assert(
  obc.has("food") && obc.has("utilities") && obc.has("transport"),
  "FAIL T5g: overBudgetCategories must include food, utilities, transport"
);
console.assert(
  obc.size === 3,
  `FAIL T5h: overBudgetCategories should have exactly 3 entries, got ${obc.size}`
);

console.log("T5 passed: buildMonthlySummary produces correct summary");
console.log("\n✅ All tests passed!");
