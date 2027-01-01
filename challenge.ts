// =============================================================
// Typed Query Planner: Parse, Optimize & Execution Report
// =============================================================
// Requirements are numbered inline. Implement every TODO.
// Compile under strict: true — no `any`, no type assertions.
// =============================================================

// ─── Branded primitives ──────────────────────────────────────

/** [R-1] Brand helper: produces a nominal type from a base type and a unique tag. */
type Brand<B, Tag extends string> = B & { readonly __brand: Tag };

/** A validated table name */
export type TableName = Brand<string, "TableName">;

/** A validated column reference in "table.column" form */
export type ColumnRef  = Brand<string, "ColumnRef">;

/** A unique plan-node ID */
export type PlanNodeId = Brand<string, "PlanNodeId">;

/** [R-2] Implement brand constructors that validate their inputs at runtime.
 *  - makeTableName: non-empty string → TableName (throw if empty)
 *  - makeColumnRef:  must match /^\w+\.\w+$/ → ColumnRef (throw if invalid)
 *  - makePlanNodeId: any non-empty string → PlanNodeId (throw if empty)
 */
export function makeTableName(raw: string): TableName {
  // TODO
  throw new Error("not implemented");
}

export function makeColumnRef(raw: string): ColumnRef {
  // TODO
  throw new Error("not implemented");
}

export function makePlanNodeId(raw: string): PlanNodeId {
  // TODO
  throw new Error("not implemented");
}

// ─── Predicate / expression types ────────────────────────────

export type LiteralValue = string | number | boolean;

/** [R-3] A typed predicate expression (discriminated union).
 *  Variants:
 *  - "eq"      : { kind:"eq",  left: ColumnRef, right: LiteralValue }
 *  - "lt"      : { kind:"lt",  left: ColumnRef, right: number }
 *  - "gt"      : { kind:"gt",  left: ColumnRef, right: number }
 *  - "and"     : { kind:"and", predicates: ReadonlyArray<Predicate> }
 *  - "or"      : { kind:"or",  predicates: ReadonlyArray<Predicate> }
 *  - "not"     : { kind:"not", predicate: Predicate }
 */
export type Predicate =
  | { readonly kind: "eq";  readonly left: ColumnRef; readonly right: LiteralValue }
  | { readonly kind: "lt";  readonly left: ColumnRef; readonly right: number }
  | { readonly kind: "gt";  readonly left: ColumnRef; readonly right: number }
  | { readonly kind: "and"; readonly predicates: ReadonlyArray<Predicate> }
  | { readonly kind: "or";  readonly predicates: ReadonlyArray<Predicate> }
  | { readonly kind: "not"; readonly predicate: Predicate };

// ─── Logical plan nodes ──────────────────────────────────────

/** [R-4] Logical plan node — discriminated union.
 *  Variants:
 *  - "scan"    : { kind:"scan",    id, table: TableName, alias?: string }
 *  - "filter"  : { kind:"filter",  id, source: LogicalNode, predicate: Predicate }
 *  - "project" : { kind:"project", id, source: LogicalNode, columns: ReadonlyArray<ColumnRef> }
 *  - "join"    : { kind:"join",    id, left: LogicalNode, right: LogicalNode,
 *                                  on: Predicate, joinType: "inner" | "left" | "cross" }
 *  - "aggregate": { kind:"aggregate", id, source: LogicalNode,
 *                                     groupBy: ReadonlyArray<ColumnRef>,
 *                                     aggregates: ReadonlyArray<AggregateExpr> }
 *  - "limit"   : { kind:"limit",   id, source: LogicalNode, count: number }
 *  - "sort"    : { kind:"sort",    id, source: LogicalNode,
 *                                  orderBy: ReadonlyArray<SortKey> }
 */
export type AggregateExpr = {
  readonly func: "sum" | "count" | "avg" | "min" | "max";
  readonly column: ColumnRef;
  readonly alias: string;
};

export type SortKey = {
  readonly column: ColumnRef;
  readonly direction: "asc" | "desc";
};

export type LogicalNode =
  | { readonly kind: "scan";      readonly id: PlanNodeId; readonly table: TableName; readonly alias?: string }
  | { readonly kind: "filter";    readonly id: PlanNodeId; readonly source: LogicalNode; readonly predicate: Predicate }
  | { readonly kind: "project";   readonly id: PlanNodeId; readonly source: LogicalNode; readonly columns: ReadonlyArray<ColumnRef> }
  | { readonly kind: "join";      readonly id: PlanNodeId; readonly left: LogicalNode; readonly right: LogicalNode; readonly on: Predicate; readonly joinType: "inner" | "left" | "cross" }
  | { readonly kind: "aggregate"; readonly id: PlanNodeId; readonly source: LogicalNode; readonly groupBy: ReadonlyArray<ColumnRef>; readonly aggregates: ReadonlyArray<AggregateExpr> }
  | { readonly kind: "limit";     readonly id: PlanNodeId; readonly source: LogicalNode; readonly count: number }
  | { readonly kind: "sort";      readonly id: PlanNodeId; readonly source: LogicalNode; readonly orderBy: ReadonlyArray<SortKey> };

// ─── Physical plan nodes ─────────────────────────────────────

/** [R-5] Physical plan node — each logical node maps to a physical operator.
 *  Mirror the LogicalNode union but add these implementation details:
 *  - "seq_scan"      (from scan)      : adds estimatedRows: number
 *  - "hash_filter"   (from filter)    : adds estimatedRows: number
 *  - "column_project"(from project)   : adds estimatedRows: number
 *  - "hash_join"     (from join)      : adds buildSide: "left" | "right", estimatedRows: number
 *  - "hash_aggregate"(from aggregate) : adds estimatedRows: number
 *  - "top_n"         (from limit)     : adds estimatedRows: number
 *  - "merge_sort"    (from sort)      : adds estimatedRows: number
 *
 *  Every variant must carry: id: PlanNodeId, estimatedRows: number,
 *  and all fields from its logical counterpart (except `kind` and `id`).
 */
export type PhysicalNode =
  | { readonly kind: "seq_scan";       readonly id: PlanNodeId; readonly table: TableName; readonly alias?: string; readonly estimatedRows: number }
  | { readonly kind: "hash_filter";    readonly id: PlanNodeId; readonly source: PhysicalNode; readonly predicate: Predicate; readonly estimatedRows: number }
  | { readonly kind: "column_project"; readonly id: PlanNodeId; readonly source: PhysicalNode; readonly columns: ReadonlyArray<ColumnRef>; readonly estimatedRows: number }
  | { readonly kind: "hash_join";      readonly id: PlanNodeId; readonly left: PhysicalNode; readonly right: PhysicalNode; readonly on: Predicate; readonly joinType: "inner" | "left" | "cross"; readonly buildSide: "left" | "right"; readonly estimatedRows: number }
  | { readonly kind: "hash_aggregate"; readonly id: PlanNodeId; readonly source: PhysicalNode; readonly groupBy: ReadonlyArray<ColumnRef>; readonly aggregates: ReadonlyArray<AggregateExpr>; readonly estimatedRows: number }
  | { readonly kind: "top_n";          readonly id: PlanNodeId; readonly source: PhysicalNode; readonly count: number; readonly estimatedRows: number }
  | { readonly kind: "merge_sort";     readonly id: PlanNodeId; readonly source: PhysicalNode; readonly orderBy: ReadonlyArray<SortKey>; readonly estimatedRows: number };

// ─── Rewrite rules ───────────────────────────────────────────

/** [R-6] A typed rewrite rule applied during optimization.
 *  - name: human-readable label
 *  - apply: receives a LogicalNode, returns a (possibly transformed) LogicalNode
 *           Return the node unchanged if the rule does not apply.
 */
export type RewriteRule = {
  readonly name: string;
  readonly apply: (node: LogicalNode) => LogicalNode;
};

/** [R-7] Implement THREE concrete rewrite rules:
 *
 *  a) predicatePushdown — if a "filter" wraps a "join", push the filter's
 *     predicate down into the join's `on` condition using an "and" combinator
 *     (i.e. replace the join's `on` with { kind:"and", predicates:[join.on, filter.predicate] })
 *     and remove the outer filter node. Otherwise return unchanged.
 *
 *  b) limitPushdown — if a "limit" wraps a "sort", swap them so sort is on
 *     top and limit is applied first (sort→limit becomes limit→sort).
 *     i.e. { sort { limit { source } } }. Otherwise return unchanged.
 *
 *  c) eliminateDoubleNot — if a "filter" has a predicate of kind "not"
 *     whose inner predicate is also "not", collapse to the inner-inner predicate.
 *     Otherwise return unchanged.
 */
export const predicatePushdown: RewriteRule = {
  name: "predicatePushdown",
  apply(node) {
    // TODO
    return node;
  },
};

export const limitPushdown: RewriteRule = {
  name: "limitPushdown",
  apply(node) {
    // TODO
    return node;
  },
};

export const eliminateDoubleNot: RewriteRule = {
  name: "eliminateDoubleNot",
  apply(node) {
    // TODO
    return node;
  },
};

// ─── Optimizer ───────────────────────────────────────────────

/** [R-8] Implement `optimizeLogicalPlan`.
 *  - Apply each rule in `rules` to every node in the logical plan tree (post-order DFS).
 *  - Return the fully rewritten LogicalNode tree.
 *  - The function must be recursive and handle all LogicalNode variants.
 */
export function optimizeLogicalPlan(
  node: LogicalNode,
  rules: ReadonlyArray<RewriteRule>
): LogicalNode {
  // TODO
  throw new Error("not implemented");
}

// ─── Logical → Physical translation ──────────────────────────

/** [R-9] Implement `translateToPhysical`.
 *  Map each LogicalNode variant to its corresponding PhysicalNode variant.
 *  - estimatedRows: use the provided `statsLookup` function to get the row estimate
 *    for a given TableName; for non-scan nodes use 1000 as a default estimate.
 *  - For "join" → "hash_join": buildSide is always "right".
 *  - Recursively translate child nodes.
 */
export function translateToPhysical(
  node: LogicalNode,
  statsLookup: (table: TableName) => number
): PhysicalNode {
  // TODO
  throw new Error("not implemented");
}

// ─── Operator metrics & execution ────────────────────────────

/** [R-10] Per-operator execution metrics */
export type OperatorMetrics = {
  readonly nodeId: PlanNodeId;
  readonly kind: PhysicalNode["kind"];
  readonly rowsProduced: number;
  readonly elapsedMs: number;
  readonly didSpill: boolean;
};

/** [R-11] Implement `executePhysicalPlan`.
 *  Perform a post-order DFS over the PhysicalNode tree, collecting an
 *  OperatorMetrics entry for every node visited.
 *  - rowsProduced  = node.estimatedRows (simulate; no real execution)
 *  - elapsedMs     = rowsProduced * 0.05  (rounded to 2 decimal places)
 *  - didSpill      = rowsProduced > spillThreshold
 *  - Return metrics in post-order (children before parents).
 */
export function executePhysicalPlan(
  plan: PhysicalNode,
  spillThreshold: number
): ReadonlyArray<OperatorMetrics> {
  // TODO
  throw new Error("not implemented");
}

// ─── Execution report ────────────────────────────────────────

/** [R-12] Typed execution report */
export type ExecutionReport = {
  readonly totalOperators: number;
  readonly totalRowsProduced: number;
  readonly totalElapsedMs: number;
  readonly spillEvents: number;
  readonly slowestOperator: OperatorMetrics | null;
  readonly operatorBreakdown: ReadonlyArray<{
    readonly kind: PhysicalNode["kind"];
    readonly count: number;
    readonly totalRows: number;
    readonly totalMs: number;
  }>;
};

/** [R-13] Implement `buildExecutionReport`.
 *  Given a list of OperatorMetrics (from executePhysicalPlan):
 *  - totalOperators:    length of metrics array
 *  - totalRowsProduced: sum of all rowsProduced
 *  - totalElapsedMs:    sum of all elapsedMs (rounded to 2 decimal places)
 *  - spillEvents:       count of metrics where didSpill === true
 *  - slowestOperator:   the metric with the highest elapsedMs (null if empty)
 *  - operatorBreakdown: one entry per distinct `kind`, each with:
 *      count     = number of operators of that kind
 *      totalRows = sum of rowsProduced for that kind
 *      totalMs   = sum of elapsedMs for that kind (rounded to 2 decimal places)
 *  - operatorBreakdown must be sorted by totalMs descending.
 */
export function buildExecutionReport(
  metrics: ReadonlyArray<OperatorMetrics>
): ExecutionReport {
  // TODO
  throw new Error("not implemented");
}

// ─── End-to-end pipeline ─────────────────────────────────────

/** [R-14] Implement `runQueryPipeline`.
 *  1. Apply `optimizeLogicalPlan` with the provided rules.
 *  2. Translate the optimized plan with `translateToPhysical` + `statsLookup`.
 *  3. Execute with `executePhysicalPlan` + `spillThreshold`.
 *  4. Build and return an `ExecutionReport`.
 */
export function runQueryPipeline(options: {
  readonly logicalPlan:   LogicalNode;
  readonly rules:         ReadonlyArray<RewriteRule>;
  readonly statsLookup:   (table: TableName) => number;
  readonly spillThreshold: number;
}): ExecutionReport {
  // TODO
  throw new Error("not implemented");
}
