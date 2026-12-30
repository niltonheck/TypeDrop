# Typed Job Scheduler: Task Queues, Dependency Graphs & Execution Report

**Difficulty:** Hard

## Scenario

You're building the scheduling core for a distributed job runner (think GitHub Actions or Temporal). Jobs carry typed payloads and retry policies, a dependency resolver topologically sorts them into execution waves, a typed runner processes each wave with concurrency limits and captures per-job outcomes, and a final execution report aggregates durations, retries, and failures — the compiler must enforce every job shape, branded ID, dependency edge, retry policy variant, and report field.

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
| Branded types (`unique symbol`) | `JobId`, `WaveIndex` + `buildJobId` / `buildWaveIndex` |
| Discriminated unions | `RetryPolicy` (none/fixed/exponential), `JobOutcome` (succeeded/failed/skipped), `ForcedOutcome` |
| Generic interfaces | `Job<TPayload>` |
| `ReadonlyArray` / `ReadonlyMap` | `ExecutionWave.jobIds`, `ExecutionReport.outcomeByJob`, all `ReadonlyArray` params |
| Utility type `Record<K, V>` | Return type of `summariseRetries` — `Record<RetryPolicy["kind"], number>` |
| Indexed access types | `RetryPolicy["kind"]` as the key of the Record |
| `satisfies` / exhaustive narrowing | Switch on `RetryPolicy["kind"]` and `ForcedOutcome["result"]` in `simulateJobRun` |
| Topological sort + cycle detection | `resolveDependencies` (Kahn's algorithm) |
| `Promise.all` + concurrency batching | `runScheduler` — waves processed sequentially, jobs within a wave batched |
| Transitive dependency failure propagation | `runScheduler` — skipping jobs whose ancestors failed/were skipped |
| Aggregation across a typed Map | `ExecutionReport` construction, `summariseRetries` |


## Bonus

Extend ExecutionReport with a criticalPath field — a ReadonlyArray of JobId representing the longest dependency chain by total durationMs, and implement a computeCriticalPath function that derives it from the waves and outcomeByJob map.
