# Typed Query Planner: Schema Inference, Join Resolution & Cost-Based Optimization

**Difficulty:** Hard

## Scenario

You're building the query planning core for an in-process analytical database. Clients submit structured queries over a typed schema registry — selecting columns, applying filters, and joining tables — and the planner must infer the output row shape, resolve join compatibility, choose a cost-ranked execution plan, and surface typed errors when the query is invalid.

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

| Skill Exercised | Where in Code |
|---|---|
| Discriminated unions (`kind` / `op` / `code` discriminants) | `ColumnType`, `SelectQuery`, `FilterPredicate`, `PlanNode`, `QueryError` |
| Generic types with constrained type parameters | `TableSchema<Name, Cols>`, `SelectQuery<R extends SchemaRegistry>`, `Result<T, E>`, `resolveQueryColumns<R>`, `buildPlan<R>` |
| `satisfies` operator for registry inference | Mock registry in test harness: `} satisfies SchemaRegistry` |
| Recursive type definitions | `FilterPredicate` (`and`/`or`/`not` self-reference), `SelectQuery` (filter/join children), `PlanNode` (Filter/HashJoin/NestedLoop children) |
| Mapped / utility types (`Record`, `Extract`) | `ColumnMap`, `SchemaRegistry`, `IndexHints`, `TableStats`; `Extract<QueryError, …>` in tests |
| Exhaustive `switch` / narrowing | `estimateCost` must handle every `PlanNode` variant; `optimizePlan` recursive traversal |
| Result/Either monad pattern | `Result<T, E>` Ok/Err; `resolveQueryColumns` and `buildPlan` return and propagate errors |
| Recursive tree traversal with typed returns | `optimizePlan` bottom-up recursion over `PlanNode` tree |
| Type-level string literal keys | `keyof R` in scan query `table` field; `Name extends string` in `TableSchema` |
| Runtime validation against typed schema | `resolveQueryColumns` cross-references `registry[table].columns` against query columns array |

## Bonus

Extend `resolveQueryColumns` to detect `AmbiguousColumn` errors in joins where the same unqualified column name (e.g. `"id"`) appears in both the left and right sub-query without a table prefix qualifier.
