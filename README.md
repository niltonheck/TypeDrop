# Typed Query Planner: Parse, Optimize & Execution Report

**Difficulty:** Hard

## Scenario

You're building the query planning core for an in-memory analytical database (think DuckDB or ClickHouse). Raw SQL-like query descriptors are parsed into a typed logical plan, an optimizer applies a chain of typed rewrite rules to produce a physical plan, a typed executor runs each physical operator and captures per-operator metrics, and a final execution report aggregates row counts, spill events, and operator timings — the compiler must enforce every plan node shape, branded column reference, rewrite rule variant, operator kind, and report field.

## How to solve

1. Open `challenge.ts`
2. Implement the types and functions marked with `TODO`
3. Verify your solution using one of the methods below

### In CodeSandbox (recommended)

1. Click the **Open Devtool** icon in the top-right corner (or press `Ctrl + \``)
2. In the Devtools panel, click **Type Check + Run Tests** to validate your solution
3. For `console.log` output and assertion results, open your **browser DevTools** (`F12` > Console tab)

### Locally

```bash
npm install
npm test    # runs tsc --noEmit && tsx challenge.test.ts
```

## Evaluation Checklist

| Skill | Where in code |
|---|---|
| Branded / nominal types | `TableName`, `ColumnRef`, `PlanNodeId` + brand constructors R-1/R-2 |
| Discriminated unions (deep) | `Predicate`, `LogicalNode`, `PhysicalNode` — R-3/R-4/R-5 |
| Exhaustive `switch` / narrowing | `optimizeLogicalPlan`, `translateToPhysical`, `executePhysicalPlan` |
| Mapped / structural type reuse | `PhysicalNode` mirrors `LogicalNode` fields per variant — R-5 |
| Utility type (`PhysicalNode["kind"]`) | `OperatorMetrics.kind`, `ExecutionReport.operatorBreakdown` — R-10/R-12 |
| Generic recursive algorithms | `optimizeLogicalPlan` post-order DFS — R-8 |
| Strategy / rule pattern (typed) | `RewriteRule` + three concrete implementations — R-6/R-7 |
| Single-pass aggregation | `buildExecutionReport` groupBy kind + sort — R-13 |
| `satisfies` / const correctness | `predicatePushdown`, `limitPushdown`, `eliminateDoubleNot` as `RewriteRule` |
| End-to-end pipeline composition | `runQueryPipeline` — R-14 |

## Bonus

Extend `RewriteRule` into a typed middleware chain where each rule can also emit a `RuleTrace` (ruleName + nodeId + didTransform) and aggregate all traces into the `ExecutionReport`.
