# Typed Query Builder: Composable Filters, Typed Joins & Paginated Result Sets

**Difficulty:** Hard

## Scenario

You're building the query-construction core for a lightweight ORM used by a SaaS analytics platform. Client code composes typed filter predicates, joins related tables, selects specific columns, and executes paginated queries — the compiler must enforce every table schema, join relationship, filter operand type, selected column shape, and paginated response envelope at the type level.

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
| Branded / nominal types | `UserRow`, `DepartmentRow`, `OrderRow` — `Brand<T, B>` helper |
| Mapped conditional types (`NumericColumns`, `ScalarColumns`) | `§ 2` — filter operand constraints |
| Discriminated union with correlated column↔value types | `FilterClause<T>` — `§ 3` |
| `Pick<T, K>` and generic key constraints | `selectColumns` — `§ 4` |
| Template literal mapped types (`PrefixKeys`) | `joinTables` — `§ 5` |
| Type-narrowing switch over discriminated union | `applyFilters` — `§ 6` |
| Generic interface with derived fields | `PaginatedResult<T>` — `§ 7` |
| Multi-step generic composition (`buildQuery`) | `§ 8` — chains §4 → §6 → §7 |
| `satisfies` / `const` type params (stretch) | Bonus: `columns` tuple as `const` type param |
| No `any`, no `as` assertions in stubs | Enforced throughout |


## Bonus

Add a `const` type parameter to `buildQuery` so the `columns` array is inferred as a tuple literal (e.g., `["id", "name"]` not `string[]`), giving the return type the tightest possible `Pick` without requiring `as const` at every call site.
