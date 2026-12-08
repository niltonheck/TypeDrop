// ─────────────────────────────────────────────
// challenge.test.ts — run with: npx ts-node challenge.test.ts
// ─────────────────────────────────────────────
import {
  pid,
  createGroup,
  addExpense,
  computeBalances,
  settleUp,
  summarize,
  type Expense,
  type Group,
  type Result,
  type ExpenseError,
} from "./challenge";

// ── Helpers ──────────────────────────────────────────────────────────────────

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    process.exitCode = 1;
  } else {
    console.log(`  ✓ PASS: ${message}`);
  }
}

// ── Mock participants ─────────────────────────────────────────────────────────

const ALICE = pid("alice");
const BOB   = pid("bob");
const CAROL = pid("carol");

// ── Test 1: createGroup ───────────────────────────────────────────────────────

console.log("\nTest 1 — createGroup");
{
  const group: Group = createGroup(["alice", "bob", "carol"]);
  assert(group.participants.has(ALICE), "group has alice");
  assert(group.participants.has(BOB),   "group has bob");
  assert(group.participants.size === 3, "group has exactly 3 participants");
  assert(group.expenses.length === 0,   "group starts with no expenses");
}

// ── Test 2: addExpense — happy path ───────────────────────────────────────────

console.log("\nTest 2 — addExpense (valid)");
{
  const group = createGroup(["alice", "bob", "carol"]);

  const expense: Expense = {
    id: "e1",
    paidBy: ALICE,
    amount: 3000, // $30.00 in cents
    splitAmong: [ALICE, BOB, CAROL],
    description: "Dinner",
  };

  const result = addExpense(group, expense);
  assert(result.ok === true, "addExpense returns ok:true for valid expense");

  if (result.ok) {
    assert(result.value.expenses.length === 1, "updated group has 1 expense");
    assert(result.value.expenses[0].id === "e1", "expense id is preserved");
    // original group must NOT be mutated
    assert(group.expenses.length === 0, "original group is not mutated");
  }
}

// ── Test 3: addExpense — validation errors ─────────────────────────────────────

console.log("\nTest 3 — addExpense (validation errors)");
{
  const group = createGroup(["alice", "bob"]);

  // zero amount
  const r1 = addExpense(group, {
    id: "e-bad-amount",
    paidBy: ALICE,
    amount: 0,
    splitAmong: [ALICE, BOB],
    description: "Free lunch",
  });
  assert(r1.ok === false && r1.error.kind === "ZERO_OR_NEGATIVE_AMOUNT",
    "rejects zero amount");

  // unknown participant
  const r2 = addExpense(group, {
    id: "e-bad-participant",
    paidBy: ALICE,
    amount: 500,
    splitAmong: [ALICE, pid("dave")], // dave is not in the group
    description: "Coffee",
  });
  assert(r2.ok === false && r2.error.kind === "UNKNOWN_PARTICIPANT",
    "rejects unknown participant in splitAmong");

  // unknown payer
  const r3 = addExpense(group, {
    id: "e-bad-payer",
    paidBy: pid("eve"),
    amount: 500,
    splitAmong: [ALICE],
    description: "Taxi",
  });
  assert(r3.ok === false && r3.error.kind === "UNKNOWN_PARTICIPANT",
    "rejects unknown payer");
}

// ── Test 4: computeBalances ────────────────────────────────────────────────────

console.log("\nTest 4 — computeBalances");
{
  // Alice pays $30, split equally among 3 → each owes $10 (1000 cents)
  // Alice net: +3000 - 1000 = +2000
  // Bob  net:           -1000
  // Carol net:          -1000
  let group = createGroup(["alice", "bob", "carol"]);
  const r = addExpense(group, {
    id: "e1",
    paidBy: ALICE,
    amount: 3000,
    splitAmong: [ALICE, BOB, CAROL],
    description: "Dinner",
  });
  assert(r.ok, "setup: expense added ok");
  if (r.ok) {
    const balances = computeBalances(r.value);
    const aliceBalance = balances.find(b => b.participantId === ALICE);
    const bobBalance   = balances.find(b => b.participantId === BOB);
    const carolBalance = balances.find(b => b.participantId === CAROL);

    assert(aliceBalance?.net === 2000,  `alice net is +2000 (got ${aliceBalance?.net})`);
    assert(bobBalance?.net   === -1000, `bob net is -1000 (got ${bobBalance?.net})`);
    assert(carolBalance?.net === -1000, `carol net is -1000 (got ${carolBalance?.net})`);
  }
}

// ── Test 5: settleUp & summarize ──────────────────────────────────────────────

console.log("\nTest 5 — settleUp / summarize");
{
  // Bob owes Alice 1000, Carol owes Alice 1000 → 2 settlements
  let group = createGroup(["alice", "bob", "carol"]);
  const r = addExpense(group, {
    id: "e1",
    paidBy: ALICE,
    amount: 3000,
    splitAmong: [ALICE, BOB, CAROL],
    description: "Dinner",
  });
  assert(r.ok, "setup: expense added ok");
  if (r.ok) {
    const { balances, settlements } = summarize(r.value);

    assert(settlements.length === 2, `2 settlements needed (got ${settlements.length})`);

    const allToAlice = settlements.every(s => s.to === ALICE);
    assert(allToAlice, "all settlements go to alice (the creditor)");

    const totalSettled = settlements.reduce((sum, s) => sum + s.amount, 0);
    assert(totalSettled === 2000, `total settled = 2000 cents (got ${totalSettled})`);
  }
}

console.log("\nDone.\n");
