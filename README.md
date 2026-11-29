# Typed Event Pipeline: Stream Ingestion, Transformation & Windowed Aggregation

**Difficulty:** Medium

## Scenario

You're building the analytics ingestion core for a real-time monitoring dashboard. Raw events arrive from multiple sources, are transformed through a typed middleware pipeline, and then bucketed into fixed time windows to produce per-source aggregation summaries — the compiler must enforce every event variant, transformer signature, pipeline stage, and window report shape.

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
| Discriminated union (`kind` tag) | `RawEvent` type — 3 variants with shared base fields |
| Distributive conditional / mapped type | `EnrichedEvent` derived automatically from `RawEvent` |
| Generic transformer type `Transformer<In, Out>` | Requirement 3 — typed middleware stage |
| `Record<RawEvent["kind"], number>` indexed type | `WindowBucket.counts` field |
| Discriminated union for result types | `PipelineResult` — `"ok"` vs `"empty"` variants |
| Type narrowing on `status` | `ingestEvents` return path + test harness checks |
| `Array.reduce` for pipeline composition | `ingestEvents` transformer fold (Req 7b) |
| `Map`-based grouping for windowing | `ingestEvents` bucket accumulation (Req 7c) |
| `satisfies` / literal type inference | `Pipeline` object in test harness |
| Aggregation with typed accumulator | `summariseWindows` — `WindowSummary` shape |


## Bonus

Extend EnrichedEvent with a generic `metadata: Record<string, unknown>` bag and update buildEnrichmentTransformer to accept an optional metadataFactory: (event: RawEvent) => Record<string, unknown> parameter, preserving full type safety.
