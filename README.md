# Typed Inventory Manager: Stock Movements, Reorder Alerts & Warehouse Report

**Difficulty:** Medium

## Scenario

You're building the inventory core for a warehouse management system (think Shopify's inventory or NetSuite). SKUs carry typed stock levels with branded quantities, incoming and outgoing movements are validated against current stock, and a warehouse report aggregates total value, per-SKU summaries, and flags any SKUs that have fallen below their reorder threshold.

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
| Branded types (`Quantity`, `UnitPrice`) | `makeQuantity`, `makeUnitPrice`, all movement/slot fields |
| Discriminated union (`StockMovement`) | `RestockMovement \| SaleMovement \| AdjustmentMovement` |
| Generic `Result<T, E>` discriminated union | `applyMovement` return type |
| Type narrowing via `kind` discriminant | Inside `applyMovement` switch/if-else |
| `Record<string, StockSlot>` indexed state | `InventoryState.slots` |
| `ReadonlyArray` for report collections | `WarehouseReport.skuReports`, `reorderAlerts` |
| Immutable state update (spread, no mutation) | `applyMovement` must return a new `InventoryState` |
| Typed error hierarchy (`InventoryErrorKind`) | `InventoryError`, all error return paths |
| `satisfies` or structural typing on report | `SKUReport` derived fields (`stockValue`, `needsReorder`) |


## Bonus

Extend `applyMovement` to accept an array of movements and apply them sequentially, short-circuiting on the first error and returning `Result<InventoryState, InventoryError & { movementIndex: number }>`.
