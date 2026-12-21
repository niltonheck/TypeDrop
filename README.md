# Typed API Rate Limiter: Token Buckets, Sliding Windows & Quota Reports

**Difficulty:** Medium

## Scenario

You're building the rate-limiting core for a multi-tenant API gateway (think Kong or AWS API Gateway). Each tenant has a typed quota policy, incoming requests are checked against per-tenant token buckets or sliding-window counters, and every decision — allow, throttle, or reject — produces a typed enforcement record that feeds a quota report.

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

| Skill | Where in `challenge.ts` |
|---|---|
| **Branded types** (`Tokens`, `WindowMs`, `TenantId`) | Lines 14–19 type declarations |
| **Brand constructor functions** with runtime validation | `tokens()`, `windowMs()`, `tenantId()` |
| **Discriminated union** narrowing (`QuotaPolicy`, `EnforcementDecision`) | `QuotaPolicy` / `EnforcementDecision` type definitions; `check()` switch/if |
| **Generic utility type** (`Readonly<QuotaPolicy>`) | `QuotaReport.policySnapshot` field |
| **`Record<TenantId, QuotaReport>`** mapped/index type | `GatewaySummary.perTenant` |
| **`Map<TenantId, TenantState>`** with typed keys | Inside `createRateLimiter` closure |
| **`satisfies` operator** | `DEFAULT_POLICIES` constant |
| **Closure-based mutable state** (no module-level state) | `createRateLimiter` factory |
| **Type narrowing in implementation** | `check()` — narrows `policy.kind` to drive algorithm |
| **Interface design** (`RateLimiter`, `QuotaReport`, `GatewaySummary`) | Exported interfaces |

## Bonus

Extend `RateLimiter` with a generic `withMiddleware<T extends QuotaPolicy>(transform: (p: T) => T): RateLimiter` method that returns a new limiter running the same algorithm on a transformed policy, preserving the `T` variant through the type system.
