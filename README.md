# Typed Workflow Engine: DAG Execution, Typed Step Runners & Execution Trace

**Difficulty:** Hard

## Scenario

You're building the execution core for a low-code automation platform. Users define workflows as directed acyclic graphs (DAGs) of typed steps — HTTP calls, data transforms, conditionals, and delays — and the engine must resolve dependency order, run steps concurrently where possible, thread outputs between steps, and produce a fully-typed execution trace the compiler can verify end to end.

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
| Discriminated unions | `WorkflowStep` union over `HttpStep \| TransformStep \| ConditionStep \| DelayStep` |
| Branded types | `TopologicalOrder` brand; isolated cast in `makeTopologicalOrder` |
| Generic mapped type lookup | `StepRunner<K>` resolves both step variant and output variant via `StepKindToStep[K]` / `StepKindToOutput[K]` |
| `satisfies` operator | Used in `buildStepRegistry` parameter to enforce runner map shape without widening |
| Result / Either pattern | `Result<T, E>` union; `validateDAG` returns `Result<TopologicalOrder, CycleError>` |
| `Promise.all` concurrency | Wave-based concurrent execution in `executeWorkflow` |
| Typed error hierarchies | `CycleError` discriminant; structured `StepTrace` with `error: string \| null` |
| Utility types | `Readonly<Record<…>>`, `readonly` arrays throughout, `[K in StepKind]` mapped registry |
| Type narrowing | Discriminating on `step.kind` inside each runner and trace collector |
| Topological sort algorithm | Kahn's / DFS implementation in `validateDAG` |


## Bonus

After `executeWorkflow` resolves, add a `replayTrace` function that re-runs only the `failed` steps from a previous `WorkflowTrace`, threading the already-successful outputs as pre-resolved upstream values.
