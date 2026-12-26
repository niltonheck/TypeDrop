// ============================================================
// Typed Inventory Manager: Stock Movements, Reorder Alerts & Warehouse Report
// ============================================================
// REQUIREMENTS (implement everything marked TODO)
//
// 1. Define a branded `Quantity` type so raw numbers cannot be used as stock counts.
// 2. Define a branded `UnitPrice` type so raw numbers cannot be used as prices.
// 3. Define the `MovementKind` discriminated union: "restock" | "sale" | "adjustment".
// 4. Each movement variant carries its own typed payload (see stubs below).
// 5. `applyMovement` validates and applies a movement to the inventory, returning a
//    `Result<InventoryState, InventoryError>`.
// 6. `generateReport` produces a fully-typed `WarehouseReport` from the current state.
// 7. All fields in every type must be derived — no `any`, no type assertions.
// ============================================================

// -------------------------------------------------------------------
// 1. Branded primitives
// -------------------------------------------------------------------

/** A non-negative integer count of physical units. */
// TODO: Define `Quantity` as a branded type over `number`.
export type Quantity = /* TODO */ never;

/** A non-negative price in the smallest currency unit (e.g. cents). */
// TODO: Define `UnitPrice` as a branded type over `number`.
export type UnitPrice = /* TODO */ never;

/** Safe constructors — implement these so callers never cast manually. */
// TODO: implement makeQuantity — throws if value < 0 or not an integer
export function makeQuantity(value: number): Quantity {
  throw new Error("TODO");
}

// TODO: implement makeUnitPrice — throws if value < 0
export function makeUnitPrice(value: number): UnitPrice {
  throw new Error("TODO");
}

// -------------------------------------------------------------------
// 2. SKU catalogue entry
// -------------------------------------------------------------------

export interface SKU {
  readonly id: string;
  readonly name: string;
  readonly unitPrice: UnitPrice;
  /** Minimum stock level before a reorder alert is raised. */
  readonly reorderThreshold: Quantity;
}

// -------------------------------------------------------------------
// 3. Per-SKU inventory slot
// -------------------------------------------------------------------

export interface StockSlot {
  readonly sku: SKU;
  currentStock: Quantity;
}

// -------------------------------------------------------------------
// 4. Inventory state
// -------------------------------------------------------------------

export interface InventoryState {
  /** Keyed by SKU id */
  readonly slots: Record<string, StockSlot>;
}

// -------------------------------------------------------------------
// 5. Discriminated movement union
// -------------------------------------------------------------------

/** Restock: a supplier delivery increases stock. */
export interface RestockMovement {
  readonly kind: "restock";
  readonly skuId: string;
  readonly units: Quantity;
  readonly supplierRef: string;
}

/** Sale: a customer order decreases stock. */
export interface SaleMovement {
  readonly kind: "sale";
  readonly skuId: string;
  readonly units: Quantity;
  readonly orderId: string;
}

/**
 * Adjustment: a manual correction (positive or negative integer delta).
 * NOTE: `delta` is a plain `number` (may be negative); it is NOT a Quantity.
 */
export interface AdjustmentMovement {
  readonly kind: "adjustment";
  readonly skuId: string;
  readonly delta: number;
  readonly reason: string;
}

// TODO: Define `StockMovement` as the discriminated union of the three movement types.
export type StockMovement = /* TODO */ never;

// -------------------------------------------------------------------
// 6. Typed error hierarchy
// -------------------------------------------------------------------

export type InventoryErrorKind =
  | "SKU_NOT_FOUND"
  | "INSUFFICIENT_STOCK"
  | "INVALID_DELTA";

export interface InventoryError {
  readonly kind: InventoryErrorKind;
  readonly message: string;
  readonly skuId: string;
}

// -------------------------------------------------------------------
// 7. Result type
// -------------------------------------------------------------------

// TODO: Define `Result<T, E>` as a discriminated union with `ok: true` / `ok: false` variants.
export type Result<T, E> = /* TODO */ never;

// -------------------------------------------------------------------
// 8. Apply a single movement
// -------------------------------------------------------------------

/**
 * TODO: Implement `applyMovement`.
 *
 * Rules:
 *  - "restock"    → add `units` to currentStock. Always succeeds if SKU exists.
 *  - "sale"       → subtract `units` from currentStock.
 *                   Fails with INSUFFICIENT_STOCK if currentStock < units.
 *  - "adjustment" → add `delta` (may be negative) to currentStock.
 *                   Fails with INVALID_DELTA if the resulting stock would be < 0.
 *  - Any movement for an unknown skuId → fails with SKU_NOT_FOUND.
 *
 * IMPORTANT: Return a NEW InventoryState (do not mutate the input).
 */
export function applyMovement(
  state: InventoryState,
  movement: StockMovement
): Result<InventoryState, InventoryError> {
  throw new Error("TODO");
}

// -------------------------------------------------------------------
// 9. Warehouse report types
// -------------------------------------------------------------------

export interface SKUReport {
  readonly skuId: string;
  readonly name: string;
  readonly currentStock: Quantity;
  readonly unitPrice: UnitPrice;
  /** currentStock × unitPrice  (in the same unit as UnitPrice) */
  readonly stockValue: number;
  /** true when currentStock <= reorderThreshold */
  readonly needsReorder: boolean;
}

export interface WarehouseReport {
  readonly generatedAt: Date;
  readonly skuReports: ReadonlyArray<SKUReport>;
  /** Sum of all SKUReport.stockValue */
  readonly totalStockValue: number;
  /** SKU ids where needsReorder === true, sorted ascending */
  readonly reorderAlerts: ReadonlyArray<string>;
}

// -------------------------------------------------------------------
// 10. Generate a warehouse report
// -------------------------------------------------------------------

/**
 * TODO: Implement `generateReport`.
 *
 * Requirements:
 *  - Produce one `SKUReport` per slot in the inventory.
 *  - `stockValue` = currentStock × unitPrice.
 *  - `needsReorder` is true when currentStock <= reorderThreshold (not strictly less than).
 *  - `totalStockValue` is the sum of all individual stockValues.
 *  - `reorderAlerts` contains the skuId of every SKU that needsReorder, sorted A→Z.
 *  - `generatedAt` should be set to `new Date()` at call time.
 */
export function generateReport(state: InventoryState): WarehouseReport {
  throw new Error("TODO");
}
