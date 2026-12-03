// challenge.test.ts
import {
  applyMutation,
  getAvailableStock,
  getLowStockAlerts,
  getAuditTrail,
  type InventoryState,
  type StockMutation,
} from "./challenge";

// -----------------------------------------------------------
// Seed data
// -----------------------------------------------------------
function makeState(): InventoryState {
  return {
    products: {
      "SKU-001": { skuId: "SKU-001", name: "Widget A", onHand: 50, reserved: 10, alertThreshold: 5 },
      "SKU-002": { skuId: "SKU-002", name: "Gadget B", onHand: 8,  reserved: 6,  alertThreshold: 3 },
      "SKU-003": { skuId: "SKU-003", name: "Doohickey C", onHand: 3, reserved: 3, alertThreshold: 2 },
    },
    auditLog: [],
  };
}

// -----------------------------------------------------------
// TEST 1 — applyMutation: valid restock
// -----------------------------------------------------------
{
  const state = makeState();
  const result = applyMutation(state, {
    kind: "restock",
    skuId: "SKU-001",
    qty: 20,
    supplierId: "SUP-99",
  });
  console.assert(result.ok === true, "TEST 1a: restock should succeed");
  if (result.ok) {
    console.assert(
      result.entry.after.onHand === 70,
      `TEST 1b: onHand should be 70 after restock, got ${result.entry.after.onHand}`
    );
    console.assert(
      state.products["SKU-001"].onHand === 70,
      "TEST 1c: state should be mutated in place"
    );
    console.assert(
      state.auditLog.length === 1,
      `TEST 1d: auditLog should have 1 entry, got ${state.auditLog.length}`
    );
  }
}

// -----------------------------------------------------------
// TEST 2 — applyMutation: reservation exceeds available stock → error
// -----------------------------------------------------------
{
  const state = makeState();
  // SKU-002: onHand=8, reserved=6 → available=2; trying to reserve 5 should fail
  const result = applyMutation(state, {
    kind: "reservation",
    skuId: "SKU-002",
    qty: 5,
    orderId: "ORD-42",
  });
  console.assert(result.ok === false, "TEST 2a: over-reservation should fail");
  if (!result.ok) {
    console.assert(
      typeof result.error === "string" && result.error.length > 0,
      "TEST 2b: error message should be a non-empty string"
    );
  }
  console.assert(
    state.auditLog.length === 0,
    "TEST 2c: failed mutation must not append to auditLog"
  );
}

// -----------------------------------------------------------
// TEST 3 — applyMutation: unknown SKU → error
// -----------------------------------------------------------
{
  const state = makeState();
  const result = applyMutation(state, {
    kind: "restock",
    skuId: "SKU-UNKNOWN",
    qty: 10,
    supplierId: "SUP-01",
  });
  console.assert(result.ok === false, "TEST 3: unknown skuId should return ok:false");
}

// -----------------------------------------------------------
// TEST 4 — getLowStockAlerts ordering and severity
// -----------------------------------------------------------
{
  const state = makeState();
  // SKU-002: available = 8 - 6 = 2 ≤ threshold 3  → warning
  // SKU-003: available = 3 - 3 = 0 ≤ threshold 2  → critical
  // SKU-001: available = 50 - 10 = 40 > threshold 5 → no alert
  const alerts = getLowStockAlerts(state);
  console.assert(alerts.length === 2, `TEST 4a: expected 2 alerts, got ${alerts.length}`);
  console.assert(
    alerts[0].severity === "critical",
    `TEST 4b: first alert should be critical, got ${alerts[0]?.severity}`
  );
  console.assert(
    alerts[1].severity === "warning",
    `TEST 4c: second alert should be warning, got ${alerts[1]?.severity}`
  );
  console.assert(
    alerts[0].skuId === "SKU-003",
    `TEST 4d: critical alert should be SKU-003, got ${alerts[0]?.skuId}`
  );
}

// -----------------------------------------------------------
// TEST 5 — getAuditTrail filtering by kind
// -----------------------------------------------------------
{
  const state = makeState();
  const mutations: StockMutation[] = [
    { kind: "restock",     skuId: "SKU-001", qty: 10, supplierId: "SUP-01" },
    { kind: "reservation", skuId: "SKU-001", qty: 5,  orderId: "ORD-01" },
    { kind: "sale",        skuId: "SKU-001", qty: 5,  orderId: "ORD-01" },
    { kind: "restock",     skuId: "SKU-002", qty: 20, supplierId: "SUP-02" },
  ];
  for (const m of mutations) applyMutation(state, m);

  const allSku001 = getAuditTrail(state, "SKU-001");
  console.assert(
    allSku001.length === 3,
    `TEST 5a: SKU-001 should have 3 audit entries, got ${allSku001.length}`
  );

  const restocksOnly = getAuditTrail(state, "SKU-001", "restock");
  console.assert(
    restocksOnly.length === 1,
    `TEST 5b: SKU-001 restock filter should return 1 entry, got ${restocksOnly.length}`
  );
  console.assert(
    restocksOnly[0].mutation.kind === "restock",
    "TEST 5c: filtered entries should all have kind 'restock'"
  );
}

// -----------------------------------------------------------
// TEST 6 — getAvailableStock sorted ascending
// -----------------------------------------------------------
{
  const state = makeState();
  const stock = getAvailableStock(state);
  console.assert(stock.length === 3, `TEST 6a: should return 3 entries, got ${stock.length}`);
  const avails = stock.map((s) => s.available);
  const isSorted = avails.every((v, i) => i === 0 || v >= avails[i - 1]);
  console.assert(isSorted, `TEST 6b: stock should be sorted ascending by available, got ${avails}`);
  console.assert(
    stock[0].available === 0,
    `TEST 6c: lowest available should be 0 (SKU-003), got ${stock[0].available}`
  );
}

console.log("All tests executed — check for assertion failures above.");
