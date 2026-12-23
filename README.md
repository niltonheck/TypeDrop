# Typed Event Pipeline: Middleware Chains, Discriminated Routing & Dead-Letter Queues

**Difficulty:** Hard

## Scenario

You're building the core of an internal event-bus for a distributed system (think AWS EventBridge or Kafka consumers). Typed events flow through a middleware pipeline, get routed to strongly-typed handlers based on their discriminated kind, and any event that fails all retries is deposited into a typed dead-letter queue with a full audit trail.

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
| Branded / opaque types with `unique symbol` | `§1` — `Brand<T,B>`, all four maker functions |
| Discriminated union narrowing | `§2` — `DomainEvent` union; `§10` — exhaustive switch in dispatch |
| Mapped type over union keys + `Extract<>` conditional | `§6` — `HandlerMap` definition |
| `Result<T,E>` / Either monad pattern | `§3`, `§8` — pipeline returns `Result<void, PipelineError>` throughout |
| Typed error hierarchy with literal union | `§4` — `MiddlewareErrorKind`, `PipelineError` |
| Higher-order function typing (middleware chain) | `§5` — `MiddlewareFn`, `§9` — `runChain` composition |
| Closure-based encapsulation (no `any`) | `§10` — `createPipeline` factory, private DLQ array |
| Async/await + retry logic with delay | `§9` — `process()` retry loop with `retryDelayMs` |
| `never` exhaustiveness guard | `§10` — default branch in handler dispatch switch |
| `ReadonlyArray` / `ReadonlySet` immutability | `§7` — `DeadLetterEntry`, `§11` — `tenantFilterMiddleware` param |
| `satisfies` / structural typing without `as` | Maker functions — only permitted cast site is inside brand makers |

## Bonus

Extend HandlerMap to support optional per-handler timeout values via a parallel `HandlerTimeoutMap = Partial<Record<DomainEvent["kind"], number>>` config field, and wire a Promise.race inside the dispatcher that races each handler against a timeout that resolves to Err({ kind: "timeout", … }).
