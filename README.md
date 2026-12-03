# Typed Inventory Tracker: Stock Mutations, Low-Stock Alerts & Audit Log

**Difficulty:** Medium

## Scenario

You're building the inventory management core for a small e-commerce warehouse. Products arrive in shipments, get reserved for orders, and are adjusted for damage — every mutation must be tracked in a typed audit log, and the system must surface low-stock alerts with enough context for the ops team to act on them.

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

| Skill | Where in the code |
|---|---|
| Discriminated union narrowing (`switch` on `kind`) | `applyMutation` — each `StockMutation` variant |
| `Record<string, Product>` lookup & mutation | `applyMutation` — product catalogue access |
| Readonly snapshot types (`Readonly<Pick<…>>`) | `AuditEntry.before` / `AuditEntry.after` fields |
| Result/Either pattern (`MutationResult`) | Return type of `applyMutation` |
| `Pick` utility type | `AvailableStock`, `AuditEntry` before/after |
| Optional function parameter typing (`filter?: MutationKind`) | `getAuditTrail` signature |
| Array sorting with a typed comparator | `getAvailableStock`, `getLowStockAlerts` |
| Literal union type (`AlertSeverity`, `MutationKind`) | `LowStockAlert.severity`, `getAuditTrail` filter |

## Bonus

Extend `applyMutation` to accept a generic `metadata` field on every mutation variant using an intersection type, and thread it through into the `AuditEntry` without losing per-kind type safety.
