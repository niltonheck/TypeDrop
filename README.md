# Typed API Rate Limiter: Token Buckets, Sliding Windows & Client Report

**Difficulty:** Hard

## Scenario

You're building the rate-limiting core for a multi-tenant API gateway (think Kong or AWS API Gateway). Each API client gets a typed rate-limit policy, incoming requests are checked against per-client token-bucket and sliding-window counters, and a periodic report aggregates request throughput, throttle events, and policy violations across all clients — the compiler must enforce every request shape, token brand, policy variant, window strategy, and report field.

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
| **Branded types** (`TokenCount`, `WindowMs`) | Type definitions + `toTokenCount` / `toWindowMs` guards |
| **Discriminated unions** (policy, outcome, snapshot) | `RateLimitPolicy`, `RequestOutcome`, `ClientSnapshot` |
| **Mapped / conditional narrowing** | `ClientSnapshot` variant narrowing inside `handleRequest` |
| **Utility types** (`RateLimitPolicy["kind"]` index access) | `ClientSummary.policyKind` field |
| **`readonly` arrays & immutable report fields** | `RateLimiterReport`, `ClientSummary.violations` |
| **Typed error class with literal union code** | `RateLimiterError` + `RateLimiterErrorCode` |
| **Encapsulated stateful factory function** | `createRateLimiter()` closure |
| **Strict null safety & exhaustive narrowing** | `handleRequest` switch on `policy.kind` |
| **Aggregation with single-pass reduce** | `generateReport` building `clientSummaries` |
| **`satisfies` / `const` type params (optional stretch)** | Bonus — policy config objects |

## Bonus

Extend the report with a `topThrottledClients: ReadonlyArray<{ clientId: string; throttled: number }>` field sorted descending by throttle count, using a single generic `sortBy` helper typed with `const` type parameters so the sort key is constrained to `keyof ClientSummary` at the call site.
