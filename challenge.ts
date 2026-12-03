// ============================================================
// Typed Inventory Tracker: Stock Mutations, Low-Stock Alerts & Audit Log
// ============================================================
// GOAL: Implement the four exported functions below.
// Constraints: strict: true, no `any`, no type assertions (`as`).
// ============================================================

// -----------------------------------------------------------
// 1. DOMAIN TYPES — do not modify these
// -----------------------------------------------------------

/** All possible reasons a stock level can change. */
export type MutationKind =
  | "restock"      // incoming shipment
  | "reservation"  // held for a pending order
  | "release"      // reservation cancelled → stock returned
  | "sale"         // reservation fulfilled → permanently consumed
  | "adjustment";  // manual correction (damage, count discrepancy, etc.)

/**
 * A discriminated union so each mutation carries exactly the
 * fields relevant to its kind.
 */
export type StockMutation =
  | { kind: "restock";     skuId: string; qty: number; supplierId: string }
  | { kind: "reservation"; skuId: string; qty: number; orderId: string }
  | { kind: "release";     skuId: string; qty: number; orderId: string }
  | { kind: "sale";        skuId: string; qty: number; orderId: string }
  | { kind: "adjustment";  skuId: string; qty: number; reason: string; delta: number };

/** A product stored in the warehouse. */
export interface Product {
  skuId: string;
  name: string;
  /** Current on-hand quantity (not counting reservations). */
  onHand: number;
  /** Quantity currently reserved for pending orders. */
  reserved: number;
  /** Alert threshold: trigger a LowStockAlert when available drops to/below this. */
  alertThreshold: number;
}

/** available = onHand − reserved */
export type AvailableStock = Pick<Product, "skuId" | "name"> & { available: number };

// -----------------------------------------------------------
// 2. AUDIT LOG TYPES
// -----------------------------------------------------------

export type AuditEntry = {
  readonly id: string;           // unique entry id, e.g. a sequential "entry-1", "entry-2" …
  readonly timestamp: number;    // Date.now() at the time of mutation
  readonly mutation: StockMutation;
  readonly before: Readonly<Pick<Product, "onHand" | "reserved">>;
  readonly after:  Readonly<Pick<Product, "onHand" | "reserved">>;
};

// -----------------------------------------------------------
// 3. ALERT TYPES
// -----------------------------------------------------------

export type AlertSeverity = "warning" | "critical";

export interface LowStockAlert {
  skuId: string;
  name: string;
  available: number;
  threshold: number;
  /** "critical" when available === 0, otherwise "warning" */
  severity: AlertSeverity;
}

// -----------------------------------------------------------
// 4. INVENTORY STATE
// -----------------------------------------------------------

export interface InventoryState {
  /** Master product catalogue, keyed by skuId. */
  products: Record<string, Product>;
  /** Append-only audit log. */
  auditLog: AuditEntry[];
}

// -----------------------------------------------------------
// 5. RESULT TYPE — used by applyMutation
// -----------------------------------------------------------

export type MutationResult =
  | { ok: true;  entry: AuditEntry }
  | { ok: false; error: string };

// -----------------------------------------------------------
// 6. FUNCTIONS TO IMPLEMENT
// -----------------------------------------------------------

/**
 * REQUIREMENT 1 — applyMutation
 *
 * Apply a single StockMutation to the InventoryState (mutate in place).
 * Return a MutationResult:
 *   • ok: false  — if the skuId is not found in state.products
 *   • ok: false  — if the mutation would make onHand or reserved negative
 *                  (e.g. selling more than reserved, or adjusting below zero)
 *   • ok: true   — otherwise; append an AuditEntry to state.auditLog and
 *                  return it in the result.
 *
 * Stock rules per kind:
 *   restock     → onHand  += qty          (reserved unchanged)
 *   reservation → reserved += qty         (onHand unchanged)
 *   release     → reserved -= qty         (onHand unchanged)
 *   sale        → reserved -= qty,        onHand -= qty
 *   adjustment  → onHand  += delta        (qty is recorded for the log but
 *                                          delta is the signed change, may be negative)
 *
 * NOTE: For `adjustment`, validate that onHand + delta >= 0.
 * NOTE: For `reservation`, validate that available (onHand − reserved) >= qty
 *       (you cannot reserve more than what is available).
 */
export function applyMutation(
  state: InventoryState,
  mutation: StockMutation
): MutationResult {
  // TODO: implement
  throw new Error("Not implemented");
}

/**
 * REQUIREMENT 2 — getAvailableStock
 *
 * Return an array of AvailableStock (available = onHand − reserved)
 * for every product in the catalogue, sorted ascending by `available`.
 */
export function getAvailableStock(state: InventoryState): AvailableStock[] {
  // TODO: implement
  throw new Error("Not implemented");
}

/**
 * REQUIREMENT 3 — getLowStockAlerts
 *
 * Return a LowStockAlert for every product whose available stock
 * (onHand − reserved) is ≤ alertThreshold.
 *
 * Severity rules:
 *   available === 0  → "critical"
 *   available  >  0  → "warning"
 *
 * Results must be sorted: "critical" alerts first, then "warning",
 * and within each group sorted ascending by available quantity.
 */
export function getLowStockAlerts(state: InventoryState): LowStockAlert[] {
  // TODO: implement
  throw new Error("Not implemented");
}

/**
 * REQUIREMENT 4 — getAuditTrail
 *
 * Return all AuditEntry records for a given skuId,
 * filtered optionally to only a specific MutationKind,
 * in chronological order (oldest first).
 *
 * The `filter` parameter is optional — omitting it returns all kinds.
 */
export function getAuditTrail(
  state: InventoryState,
  skuId: string,
  filter?: MutationKind
): AuditEntry[] {
  // TODO: implement
  throw new Error("Not implemented");
}
