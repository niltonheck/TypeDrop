// challenge.test.ts
import {
  makeTableName, makeColumnRef, makePlanNodeId,
  predicatePushdown, limitPushdown, eliminateDoubleNot,
  optimizeLogicalPlan, translateToPhysical,
  executePhysicalPlan, buildExecutionReport, runQueryPipeline,
  type LogicalNode, type TableName,
} from "./challenge";

// ─── Helpers ─────────────────────────────────────────────────
const orders    = makeTableName("orders");
const customers = makeTableName("customers");
const oId       = makePlanNodeId("n1");
const cId       = makePlanNodeId("n2");
const jId       = makePlanNodeId("n3");
const fId       = makePlanNodeId("n4");
const lId       = makePlanNodeId("n5");
const sId       = makePlanNodeId("n6");
const pId       = makePlanNodeId("n7");

const colAmount   = makeColumnRef("orders.amount");
const colCustId   = makeColumnRef("orders.customer_id");
const colId       = makeColumnRef("customers.id");
const colName     = makeColumnRef("customers.name");

// ─── Brand constructors ───────────────────────────────────────
console.assert(makeTableName("orders") === "orders", "makeTableName should return the raw string value");
console.assert(makeColumnRef("orders.amount") === "orders.amount", "makeColumnRef should return the raw string value");

let threw = false;
try { makeColumnRef("badcolumn"); } catch { threw = true; }
console.assert(threw, "makeColumnRef should throw for 'badcolumn' (no dot separator)");

threw = false;
try { makeTableName(""); } catch { threw = true; }
console.assert(threw, "makeTableName should throw for empty string");

// ─── Logical plan fixture ─────────────────────────────────────
//
//  project([customers.name, orders.amount])
//    filter(orders.amount > 100)
//      join(inner, orders.customer_id = customers.id)
//        scan(orders)
//        scan(customers)
//

const scanOrders: LogicalNode = {
  kind: "scan", id: oId, table: orders,
};
const scanCustomers: LogicalNode = {
  kind: "scan", id: cId, table: customers,
};
const joinNode: LogicalNode = {
  kind: "join", id: jId,
  left: scanOrders, right: scanCustomers,
  on: { kind: "eq", left: colCustId, right: "customers.id" },
  joinType: "inner",
};
const filterNode: LogicalNode = {
  kind: "filter", id: fId,
  source: joinNode,
  predicate: { kind: "gt", left: colAmount, right: 100 },
};
const projectNode: LogicalNode = {
  kind: "project", id: pId,
  source: filterNode,
  columns: [colName, colAmount],
};

// ─── Test: predicatePushdown rule ────────────────────────────
// The filter wraps a join → predicate should be merged into join.on
const pushed = predicatePushdown.apply(filterNode);
console.assert(
  pushed.kind === "join",
  `predicatePushdown: expected root to become 'join', got '${pushed.kind}'`
);
if (pushed.kind === "join") {
  console.assert(
    pushed.on.kind === "and",
    `predicatePushdown: expected join.on.kind === 'and', got '${pushed.on.kind}'`
  );
}

// ─── Test: limitPushdown rule ─────────────────────────────────
// limit → sort  should become  sort → limit
const sortNode: LogicalNode = {
  kind: "sort", id: sId,
  source: scanOrders,
  orderBy: [{ column: colAmount, direction: "desc" }],
};
const limitNode: LogicalNode = {
  kind: "limit", id: lId, source: sortNode, count: 10,
};
const swapped = limitPushdown.apply(limitNode);
console.assert(
  swapped.kind === "sort",
  `limitPushdown: expected root to become 'sort', got '${swapped.kind}'`
);
if (swapped.kind === "sort") {
  console.assert(
    swapped.source.kind === "limit",
    `limitPushdown: expected sort.source to be 'limit', got '${swapped.source.kind}'`
  );
}

// ─── Test: eliminateDoubleNot rule ────────────────────────────
const doubleNotFilter: LogicalNode = {
  kind: "filter", id: fId,
  source: scanOrders,
  predicate: {
    kind: "not",
    predicate: { kind: "not", predicate: { kind: "gt", left: colAmount, right: 50 } },
  },
};
const simplified = eliminateDoubleNot.apply(doubleNotFilter);
console.assert(
  simplified.kind === "filter",
  `eliminateDoubleNot: expected 'filter', got '${simplified.kind}'`
);
if (simplified.kind === "filter") {
  console.assert(
    simplified.predicate.kind === "gt",
    `eliminateDoubleNot: expected predicate.kind === 'gt', got '${simplified.predicate.kind}'`
  );
}

// ─── Test: full pipeline ──────────────────────────────────────
const statsLookup = (t: TableName): number =>
  t === orders ? 5000 : t === customers ? 200 : 1000;

const report = runQueryPipeline({
  logicalPlan: projectNode,
  rules: [predicatePushdown, limitPushdown, eliminateDoubleNot],
  statsLookup,
  spillThreshold: 3000,
});

console.assert(
  report.totalOperators > 0,
  `runQueryPipeline: expected totalOperators > 0, got ${report.totalOperators}`
);
console.assert(
  report.totalRowsProduced > 0,
  `runQueryPipeline: expected totalRowsProduced > 0, got ${report.totalRowsProduced}`
);
console.assert(
  report.spillEvents >= 0,
  `runQueryPipeline: spillEvents should be a non-negative number`
);
console.assert(
  report.slowestOperator !== null,
  `runQueryPipeline: slowestOperator should not be null for a non-empty plan`
);
console.assert(
  report.operatorBreakdown.length > 0,
  `runQueryPipeline: operatorBreakdown should not be empty`
);

// Breakdown sorted by totalMs descending
const bk = report.operatorBreakdown;
for (let i = 0; i < bk.length - 1; i++) {
  console.assert(
    bk[i].totalMs >= bk[i + 1].totalMs,
    `operatorBreakdown: entry[${i}].totalMs (${bk[i].totalMs}) should be >= entry[${i+1}].totalMs (${bk[i+1].totalMs})`
  );
}

console.log("All assertions passed ✓");
console.log("Execution report:", JSON.stringify(report, null, 2));
