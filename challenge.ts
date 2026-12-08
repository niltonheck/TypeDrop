// ─────────────────────────────────────────────
// Typed Expense Splitter
// challenge.ts — fill in every TODO, no `any` allowed
// ─────────────────────────────────────────────

// ── 1. Core domain types ────────────────────────────────────────────────────

/** Every participant in the group is identified by a unique string id. */
export type ParticipantId = string & { readonly __brand: "ParticipantId" };

/** Helper — call this wherever you need to create a ParticipantId at runtime. */
export function pid(id: string): ParticipantId {
  return id as ParticipantId;
}

/**
 * A single expense paid by one participant and split among one or more others.
 *
 * Requirements:
 *  - `id`       — unique expense identifier
 *  - `paidBy`   — the participant who fronted the money
 *  - `amount`   — total cost in cents (whole number, > 0)
 *  - `splitAmong` — non-empty array of participants who share the cost
 *                   (the payer may or may not be included)
 *  - `description` — human-readable label
 */
export type Expense = {
  // TODO: define all five fields with their exact types
  id: string;
  paidBy: ParticipantId;
  amount: number;
  splitAmong: [ParticipantId, ...ParticipantId[]]; // non-empty tuple
  description: string;
};

/**
 * A net balance entry for one participant.
 * Positive `net` → they are owed money.
 * Negative `net` → they owe money.
 * Zero           → they are settled.
 */
export type BalanceEntry = {
  participantId: ParticipantId;
  net: number; // in cents
};

/**
 * One leg of the settlement plan.
 * `from` pays `amount` cents to `to`.
 */
export type Settlement = {
  from: ParticipantId;
  to: ParticipantId;
  amount: number; // in cents, always > 0
};

// ── 2. Result type ───────────────────────────────────────────────────────────

/**
 * A discriminated union for operations that can fail.
 *
 * TODO: Define `Result<T, E>` as a discriminated union with:
 *   - `{ ok: true;  value: T }`
 *   - `{ ok: false; error: E }`
 */
export type Result<T, E> = /* TODO */ { ok: true; value: T } | { ok: false; error: E };

// ── 3. Error types ───────────────────────────────────────────────────────────

/** Errors that can occur when recording an expense. */
export type ExpenseError =
  | { kind: "ZERO_OR_NEGATIVE_AMOUNT"; amount: number }
  | { kind: "EMPTY_SPLIT"; expenseId: string }
  | { kind: "UNKNOWN_PARTICIPANT"; participantId: ParticipantId };

// ── 4. Group state ───────────────────────────────────────────────────────────

/**
 * The full state of a group expense session.
 *
 * TODO: fill in the type — it needs:
 *   - `participants` — a ReadonlySet of ParticipantId
 *   - `expenses`     — a readonly array of Expense
 */
export type Group = {
  // TODO
  participants: ReadonlySet<ParticipantId>;
  expenses: readonly Expense[];
};

// ── 5. Functions to implement ────────────────────────────────────────────────

/**
 * Create a new, empty Group with the given participant ids.
 *
 * Requirements:
 *  - Accepts a non-empty array of raw strings and brands them as ParticipantId.
 *  - Returns a Group with no expenses.
 */
export function createGroup(
  participantIds: [string, ...string[]]
): Group {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Add an expense to a group.
 *
 * Requirements:
 *  1. `amount` must be > 0 — return `ZERO_OR_NEGATIVE_AMOUNT` otherwise.
 *  2. `splitAmong` must be non-empty — return `EMPTY_SPLIT` otherwise.
 *  3. Every participant in `splitAmong` AND `paidBy` must exist in the group
 *     — return `UNKNOWN_PARTICIPANT` for the first unknown id found.
 *  4. On success return `{ ok: true, value: updatedGroup }`.
 *
 * Note: do NOT mutate the incoming group; return a new Group.
 */
export function addExpense(
  group: Group,
  expense: Expense
): Result<Group, ExpenseError> {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Compute the net balance for every participant.
 *
 * Rules:
 *  - For each expense, the payer receives credit for the full amount.
 *  - The cost is divided equally (integer division — floor) among all in
 *    `splitAmong`. Each of those participants is debited their share.
 *  - Remainders (amount % splitAmong.length) are ignored for simplicity.
 *
 * Returns one BalanceEntry per participant (including those with net === 0).
 * The order of entries must match the insertion order of `group.participants`.
 */
export function computeBalances(group: Group): BalanceEntry[] {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Produce a minimal settlement plan from a list of balance entries.
 *
 * Algorithm (greedy is fine):
 *  - Collect all participants with a positive net (creditors) and negative net
 *    (debtors) into two lists sorted by absolute value descending.
 *  - Repeatedly match the largest debtor with the largest creditor:
 *      • settlement amount = min(|debtor.net|, creditor.net)
 *      • emit a Settlement { from: debtor, to: creditor, amount }
 *      • reduce both balances accordingly
 *      • remove any entry whose net reaches 0
 *  - Stop when both lists are empty.
 *
 * Returns an array of Settlements (may be empty if everyone is already settled).
 */
export function settleUp(balances: BalanceEntry[]): Settlement[] {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Convenience function: given a Group, return both the balance sheet and the
 * settlement plan in one call.
 *
 * TODO: define the return type as an object with:
 *   - `balances`    — BalanceEntry[]
 *   - `settlements` — Settlement[]
 */
export function summarize(group: Group): { balances: BalanceEntry[]; settlements: Settlement[] } {
  // TODO
  throw new Error("Not implemented");
}
