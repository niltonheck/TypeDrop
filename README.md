# Typed Event Pipeline: Filtering, Transformation & Delivery Report

**Difficulty:** Medium

## Scenario

You're building the core of an analytics event pipeline (think Segment or Rudderstack). Incoming events carry typed payloads and source metadata, a pipeline applies a chain of typed middleware transforms, a router dispatches each transformed event to matching destinations based on filter rules, and a delivery report summarises successes, failures, and dropped events per destination.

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


| Skill Exercised | Where in the Code |
|---|---|
| Discriminated union (`kind` field) | `PipelineEvent = PageEvent \| TrackEvent \| IdentifyEvent` |
| Branded primitive types | `EventId`, `SourceId`, `DestId` with `Brand<T,B>` |
| Readonly generic arrays (`readonly T[]`) | `createPipeline(middlewares: readonly Middleware[])`, `buildRouter` entries |
| `satisfies`-compatible structural typing | `Destination`, `FilterRule`, `DeliveryOutcome` union shapes |
| Discriminated union narrowing at runtime | `route()` — matching `ev.kind` against `rule.kinds`, `DeliveryOutcome` status checks in report |
| Higher-order functions / function types | `Middleware = (event: PipelineEvent) => PipelineEvent \| null`, `deliver` on `Destination` |
| `Map<K, V>` with branded key type | `Map<DestId, DeliveryOutcome>` returned by `Router.route` |
| Single-pass aggregation with `Record`/`Map` | `generateDeliveryReport` — accumulating per-destination counts |
| Null short-circuit / control flow | `createPipeline` — stop chain on first `null` middleware result |
| Deduplication with `Set` | `failureReasons` deduplication in `DestinationSummary` |


## Bonus

Extend `FilterRule` with an optional `sourceAllowList: readonly SourceId[]` field and enforce it inside `buildRouter` — the compiler should prevent passing a plain `string` where a `SourceId` brand is required.
