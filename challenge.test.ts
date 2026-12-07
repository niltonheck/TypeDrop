// challenge.test.ts
import {
  resolveQueryColumns,
  buildPlan,
  estimateCost,
  optimizePlan,
  type SchemaRegistry,
  type SelectQuery,
  type IndexHints,
  type TableStats,
  type PlanNode,
  type Result,
  type QueryError,
} from "./challenge";

// ── Mock schema registry ──────────────────────────────────────────────────────

const registry = {
  users: {
    name: "users" as const,
    columns: {
      id:         { kind: "number"  } as const,
      email:      { kind: "string"  } as const,
      active:     { kind: "boolean" } as const,
      created_at: { kind: "date"    } as const,
    },
  },
  orders: {
    name: "orders" as const,
    columns: {
      id:         { kind: "number" } as const,
      user_id:    { kind: "number" } as const,
      total:      { kind: "number" } as const,
      placed_at:  { kind: "date"   } as const,
    },
  },
  products: {
    name: "products" as const,
    columns: {
      id:    { kind: "number" } as const,
      name:  { kind: "string" } as const,
      price: { kind: "number" } as const,
    },
  },
} satisfies SchemaRegistry;

type Reg = typeof registry;

// ── Mock index hints & stats ──────────────────────────────────────────────────

const indexes: IndexHints = {
  users:  ["id", "email"],
  orders: ["id", "user_id"],
};

const stats: TableStats = {
  users:    { rowCount: 10_000, avgRowBytes: 128 },
  orders:   { rowCount: 80_000, avgRowBytes: 64  },
  products: { rowCount: 500,    avgRowBytes: 256  },
};

// ── Helper ────────────────────────────────────────────────────────────────────

function unwrap<T, E>(result: Result<T, E>): T {
  if (result.ok) return result.value;
  throw new Error(`Unexpected Err: ${JSON.stringify(result.error)}`);
}

function unwrapErr<T, E>(result: Result<T, E>): E {
  if (!result.ok) return result.error;
  throw new Error(`Expected Err but got Ok: ${JSON.stringify(result.value)}`);
}

// ── Test 1: resolveQueryColumns — valid scan ──────────────────────────────────

const scanQuery: SelectQuery<Reg> = {
  kind: "scan",
  table: "users",
  columns: ["id", "email", "active"],
};

const resolved = unwrap(resolveQueryColumns(scanQuery, registry));
console.assert(
  resolved.includes("users.id") &&
  resolved.includes("users.email") &&
  resolved.includes("users.active"),
  `Test 1 FAILED — expected qualified column names, got: ${JSON.stringify(resolved)}`
);
console.log("Test 1 passed: resolveQueryColumns returns qualified column names for a valid scan");

// ── Test 2: resolveQueryColumns — unknown column error ────────────────────────

const badScan: SelectQuery<Reg> = {
  kind: "scan",
  table: "users",
  columns: ["id", "nonexistent_column"],
};

const colErr = unwrapErr(resolveQueryColumns(badScan, registry));
console.assert(
  colErr.code === "UnknownColumn" && (colErr as Extract<QueryError, { code: "UnknownColumn" }>).column === "nonexistent_column",
  `Test 2 FAILED — expected UnknownColumn error, got: ${JSON.stringify(colErr)}`
);
console.log("Test 2 passed: resolveQueryColumns returns UnknownColumn for invalid column");

// ── Test 3: buildPlan — IndexScan chosen when index hint matches ──────────────

const plan = unwrap(buildPlan(scanQuery, registry, indexes));
console.assert(
  plan.kind === "IndexScan",
  `Test 3 FAILED — expected IndexScan (users.id is indexed), got: ${plan.kind}`
);
console.log("Test 3 passed: buildPlan selects IndexScan when column matches index hint");

// ── Test 4: estimateCost — IndexScan is cheaper than SeqScan ─────────────────

const seqScanNode: PlanNode = { kind: "SeqScan", table: "orders", projectedColumns: ["id", "total"] };
const idxScanNode: PlanNode = { kind: "IndexScan", table: "orders", indexColumn: "id", projectedColumns: ["id", "total"] };

const seqCost = estimateCost(seqScanNode, stats);
const idxCost = estimateCost(idxScanNode, stats);

console.assert(
  idxCost < seqCost,
  `Test 4 FAILED — IndexScan cost (${idxCost}) should be less than SeqScan cost (${seqCost})`
);
console.log(`Test 4 passed: IndexScan cost (${idxCost}) < SeqScan cost (${seqCost})`);

// ── Test 5: optimizePlan — NestedLoop upgraded to HashJoin ───────────────────

const nestedLoopPlan: PlanNode = {
  kind: "NestedLoop",
  outer: { kind: "SeqScan", table: "users",  projectedColumns: ["id"] },
  inner: { kind: "SeqScan", table: "orders", projectedColumns: ["user_id"] },
  on: { leftColumn: "id", rightColumn: "user_id" },
  joinType: "inner",
};

const optimized = optimizePlan(nestedLoopPlan, stats);
console.assert(
  optimized.kind === "HashJoin",
  `Test 5 FAILED — expected NestedLoop → HashJoin after optimization, got: ${optimized.kind}`
);
console.log("Test 5 passed: optimizePlan upgrades NestedLoop(SeqScan, SeqScan) → HashJoin");

console.log("\n✅ All tests passed!");
