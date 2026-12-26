// challenge.test.ts
import {
  makeQuantity,
  makeUnitPrice,
  applyMovement,
  generateReport,
  InventoryState,
  StockMovement,
  Result,
  InventoryError,
} from "./challenge";

// -------------------------------------------------------------------
// Helper: unwrap a successful Result or throw
// -------------------------------------------------------------------
function unwrap<T>(result: Result<T, InventoryError>): T {
  if (!result.ok) throw new Error(`Unexpected error: ${result.error.message}`);
  return result.value;
}

// -------------------------------------------------------------------
// Seed inventory
// -------------------------------------------------------------------
const seedState: InventoryState = {
  slots: {
    "SKU-001": {
      sku: {
        id: "SKU-001",
        name: "Wireless Keyboard",
        unitPrice: makeUnitPrice(4999),   // $49.99 in cents
        reorderThreshold: makeQuantity(10),
      },
      currentStock: makeQuantity(25),
    },
    "SKU-002": {
      sku: {
        id: "SKU-002",
        name: "USB-C Hub",
        unitPrice: makeUnitPrice(2999),
        reorderThreshold: makeQuantity(5),
      },
      currentStock: makeQuantity(4), // already below reorder threshold
    },
    "SKU-003": {
      sku: {
        id: "SKU-003",
        name: "Mechanical Mouse",
        unitPrice: makeUnitPrice(3499),
        reorderThreshold: makeQuantity(8),
      },
      currentStock: makeQuantity(8), // exactly at threshold → needs reorder
    },
  },
};

// -------------------------------------------------------------------
// Test 1: Restock increases stock correctly
// -------------------------------------------------------------------
const restockMove: StockMovement = {
  kind: "restock",
  skuId: "SKU-001",
  units: makeQuantity(20),
  supplierRef: "PO-9900",
};
const afterRestock = unwrap(applyMovement(seedState, restockMove));
console.assert(
  afterRestock.slots["SKU-001"].currentStock === 45,
  `Test 1 FAILED: expected 45 units after restock, got ${afterRestock.slots["SKU-001"].currentStock}`
);
console.log("Test 1 passed: restock increases stock ✓");

// -------------------------------------------------------------------
// Test 2: Sale decreases stock correctly
// -------------------------------------------------------------------
const saleMove: StockMovement = {
  kind: "sale",
  skuId: "SKU-002",
  units: makeQuantity(2),
  orderId: "ORD-1234",
};
const afterSale = unwrap(applyMovement(seedState, saleMove));
console.assert(
  afterSale.slots["SKU-002"].currentStock === 2,
  `Test 2 FAILED: expected 2 units after sale, got ${afterSale.slots["SKU-002"].currentStock}`
);
console.log("Test 2 passed: sale decreases stock ✓");

// -------------------------------------------------------------------
// Test 3: Sale with insufficient stock returns an error
// -------------------------------------------------------------------
const oversaleMove: StockMovement = {
  kind: "sale",
  skuId: "SKU-002",
  units: makeQuantity(99),
  orderId: "ORD-5678",
};
const oversaleResult = applyMovement(seedState, oversaleMove);
console.assert(
  !oversaleResult.ok && oversaleResult.error.kind === "INSUFFICIENT_STOCK",
  `Test 3 FAILED: expected INSUFFICIENT_STOCK error`
);
console.log("Test 3 passed: insufficient stock returns error ✓");

// -------------------------------------------------------------------
// Test 4: Adjustment with negative delta that would go below 0 fails
// -------------------------------------------------------------------
const badAdjustMove: StockMovement = {
  kind: "adjustment",
  skuId: "SKU-003",
  delta: -100,
  reason: "Shrinkage audit",
};
const badAdjResult = applyMovement(seedState, badAdjustMove);
console.assert(
  !badAdjResult.ok && badAdjResult.error.kind === "INVALID_DELTA",
  `Test 4 FAILED: expected INVALID_DELTA error`
);
console.log("Test 4 passed: negative delta below zero returns error ✓");

// -------------------------------------------------------------------
// Test 5: generateReport flags correct reorder alerts & totals
// -------------------------------------------------------------------
const report = generateReport(seedState);

// SKU-002 (stock 4 <= threshold 5) and SKU-003 (stock 8 <= threshold 8) need reorder
console.assert(
  report.reorderAlerts.length === 2 &&
    report.reorderAlerts[0] === "SKU-002" &&
    report.reorderAlerts[1] === "SKU-003",
  `Test 5a FAILED: reorderAlerts = ${JSON.stringify(report.reorderAlerts)}`
);

const expectedTotal =
  25 * 4999 + // SKU-001
  4 * 2999 +  // SKU-002
  8 * 3499;   // SKU-003
console.assert(
  report.totalStockValue === expectedTotal,
  `Test 5b FAILED: expected totalStockValue ${expectedTotal}, got ${report.totalStockValue}`
);
console.log("Test 5 passed: report reorder alerts and total stock value ✓");

console.log("\n✅ All tests passed!");
