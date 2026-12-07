// =============================================================
// Typed Query Planner: Schema Inference, Join Resolution & Cost-Based Optimization
// =============================================================
// REQUIREMENTS (implement every numbered item):
//
// 1. Define a `ColumnType` discriminated union covering:
//    "string" | "number" | "boolean" | "date" | "nullable" (wraps another ColumnType)
//
// 2. Define a `TableSchema<Name extends string, Cols extends ColumnMap>` type where
//    `ColumnMap` maps column-name strings to `ColumnType`.
//    A `SchemaRegistry` is a Record mapping table names to TableSchema of any columns.
//
// 3. Define a `SelectQuery<R extends SchemaRegistry>` discriminated-union query AST with
//    three variants (use a `kind` discriminant):
//      - "scan"   : { kind: "scan"; table: keyof R; columns: ReadonlyArray<string> }
//      - "filter" : { kind: "filter"; source: SelectQuery<R>; predicate: FilterPredicate }
//      - "join"   : { kind: "join"; left: SelectQuery<R>; right: SelectQuery<R>;
//                     on: JoinCondition; joinType: "inner" | "left" | "right" }
//
// 4. Define `FilterPredicate` as a discriminated union:
//      - "eq"      : { op: "eq";  column: string; value: unknown }
//      - "gt"      : { op: "gt";  column: string; value: unknown }
//      - "lt"      : { op: "lt";  column: string; value: unknown }
//      - "between" : { op: "between"; column: string; low: unknown; high: unknown }
//      - "and"     : { op: "and"; left: FilterPredicate; right: FilterPredicate }
//      - "or"      : { op: "or";  left: FilterPredicate; right: FilterPredicate }
//      - "not"     : { op: "not"; operand: FilterPredicate }
//
// 5. Define `JoinCondition`:
//      { leftColumn: string; rightColumn: string }
//
// 6. Define a `PlanNode` discriminated union representing a physical execution plan:
//      - "SeqScan"    : { kind: "SeqScan";   table: string; projectedColumns: string[] }
//      - "IndexScan"  : { kind: "IndexScan"; table: string; indexColumn: string; projectedColumns: string[] }
//      - "HashJoin"   : { kind: "HashJoin";  left: PlanNode; right: PlanNode; on: JoinCondition; joinType: "inner" | "left" | "right" }
//      - "NestedLoop" : { kind: "NestedLoop"; outer: PlanNode; inner: PlanNode; on: JoinCondition; joinType: "inner" | "left" | "right" }
//      - "Filter"     : { kind: "Filter"; source: PlanNode; predicate: FilterPredicate }
//
// 7. Define a typed `QueryError` discriminated union:
//      - "UnknownTable"   : { code: "UnknownTable";  table: string }
//      - "UnknownColumn"  : { code: "UnknownColumn"; table: string; column: string }
//      - "TypeMismatch"   : { code: "TypeMismatch";  column: string; expected: ColumnType; got: ColumnType }
//      - "AmbiguousColumn": { code: "AmbiguousColumn"; column: string; tables: string[] }
//
// 8. Define a `Result<T, E>` generic type (Ok | Err variant).
//
// 9. Implement `resolveQueryColumns(query: SelectQuery<R>, registry: R): Result<string[], QueryError>`
//    - For a "scan", validate the table exists in the registry and every requested column
//      exists on that table. Return the list of resolved "table.column" qualified names.
//    - For a "filter", delegate to the source and return its columns unchanged.
//    - For a "join", resolve both sides; on success union the column lists; detect
//      ambiguous column names (same unqualified name on both sides without table prefix).
//    - Return the first `QueryError` encountered on any failure.
//
// 10. Implement `buildPlan(query: SelectQuery<R>, registry: R, indexes: IndexHints): Result<PlanNode, QueryError>`
//     - `IndexHints` is a Record<string, string[]> mapping table → indexed column names.
//     - For a "scan": if any column in the scan matches an index hint for that table,
//       emit an `IndexScan` (pick the first matching index column); otherwise `SeqScan`.
//     - For a "filter" wrapping a scan: push the filter predicate down into a `Filter`
//       node wrapping the chosen scan node.
//     - For a "join": build both sides; choose `HashJoin` when both sides are SeqScan
//       or IndexScan at their root; otherwise `NestedLoop`.
//     - Propagate any `QueryError` from sub-plans immediately.
//
// 11. Implement `estimateCost(plan: PlanNode, stats: TableStats): number`
//     - `TableStats` is a Record<string, { rowCount: number; avgRowBytes: number }>.
//     - SeqScan  cost = rowCount * avgRowBytes * 1.0  (or 0 if table not in stats)
//     - IndexScan cost = rowCount * avgRowBytes * 0.1
//     - Filter   cost = estimateCost(source) * 0.8
//     - HashJoin / NestedLoop: sum of child costs; NestedLoop adds a multiplier of
//       (leftRowCount * rightRowCount * 0.001) where rowCounts come from stats if available
//       (use 1 as a fallback for unknown tables).
//     - The function must be exhaustive over every `PlanNode` variant.
//
// 12. Implement `optimizePlan(plan: PlanNode, stats: TableStats): PlanNode`
//     - If a `NestedLoop` node has both children rooted at a SeqScan/IndexScan, replace
//       it with a `HashJoin` carrying the same `on` and `joinType`.
//     - Apply the optimization recursively to all child `PlanNode`s first (bottom-up).
//     - All other node kinds pass through with their children optimized.
//     - Return type must be `PlanNode`.

// ── Primitive column types ────────────────────────────────────────────────────

export type ColumnType = TODO; // requirement 1

// ── Schema registry ───────────────────────────────────────────────────────────

export type ColumnMap = TODO; // requirement 2

export interface TableSchema<Name extends string, Cols extends ColumnMap> {
  name: Name;
  columns: Cols;
}

export type SchemaRegistry = TODO; // requirement 2

// ── Filter predicate ──────────────────────────────────────────────────────────

export type FilterPredicate = TODO; // requirement 4

// ── Join condition ────────────────────────────────────────────────────────────

export type JoinCondition = TODO; // requirement 5

// ── Query AST ─────────────────────────────────────────────────────────────────

export type SelectQuery<R extends SchemaRegistry> = TODO; // requirement 3

// ── Physical plan nodes ───────────────────────────────────────────────────────

export type PlanNode = TODO; // requirement 6

// ── Errors & Result ───────────────────────────────────────────────────────────

export type QueryError = TODO; // requirement 7

export type Result<T, E> = TODO; // requirement 8

// ── Supporting input types ────────────────────────────────────────────────────

export type IndexHints = Record<string, string[]>;

export type TableStats = Record<string, { rowCount: number; avgRowBytes: number }>;

// ── Functions to implement ────────────────────────────────────────────────────

/**
 * Requirement 9 — validate query columns against the registry.
 */
export function resolveQueryColumns<R extends SchemaRegistry>(
  query: SelectQuery<R>,
  registry: R
): Result<string[], QueryError> {
  throw new Error("TODO: implement resolveQueryColumns");
}

/**
 * Requirement 10 — translate a validated query AST into a physical PlanNode.
 */
export function buildPlan<R extends SchemaRegistry>(
  query: SelectQuery<R>,
  registry: R,
  indexes: IndexHints
): Result<PlanNode, QueryError> {
  throw new Error("TODO: implement buildPlan");
}

/**
 * Requirement 11 — estimate the execution cost of a plan.
 */
export function estimateCost(plan: PlanNode, stats: TableStats): number {
  throw new Error("TODO: implement estimateCost");
}

/**
 * Requirement 12 — bottom-up optimization pass over a plan tree.
 */
export function optimizePlan(plan: PlanNode, stats: TableStats): PlanNode {
  throw new Error("TODO: implement optimizePlan");
}
