# Typed Workflow Engine: DAG Execution, Step Retries & Run Telemetry

**Difficulty:** Hard

## Scenario

You're building the execution core for a workflow automation platform. Users define pipelines as directed acyclic graphs (DAGs) of typed steps — each step declares its input/output contract, retry policy, and dependencies. The engine must topologically schedule steps, propagate outputs as inputs to dependents, enforce retry budgets, and emit a fully-typed telemetry trace so operators can diagnose failures.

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


| Skill exercised | Where in the code |
|---|---|
| Branded / opaque types | `StepId`, `RunId` — `Brand<T,B>` with `unique symbol` |
| Generic interfaces | `StepDef<I, O>` — per-step input/output contracts |
| Discriminated unions | `StepResult<T>` (3 members) and `TelemetryEvent` (5 members) |
| Conditional / narrowing logic | Status guards in `runWorkflow` and `summariseRun` |
| Utility types | `Record<string, StepResult<unknown>>` for run results |
| `ReadonlyArray` | `Workflow.steps` enforced immutable |
| Exhaustive union handling | All `StepResult` variants handled in `summariseRun` |
| Async / retry logic | Retry loop with `sleep` in `runWorkflow` |
| Graph algorithm (topo sort) | Kahn's algorithm in `buildExecutionOrder` |
| `satisfies` / type inference | Test harness `makeStep` generic inference |


## Bonus

After `runWorkflow` succeeds, add a `replayRun` function that accepts a `WorkflowRun` and replays only the failed (or skipped) steps — reusing cached `StepResult` values for steps that already succeeded — returning a new `WorkflowRun`.
