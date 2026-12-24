# Typed Job Queue: Priority Scheduling, Retry Policies & Run Report

**Difficulty:** Medium

## Scenario

You're building the scheduling core for a background job processor (think BullMQ or Sidekiq). Jobs carry typed payloads and priority levels, a dispatcher selects the next job using a priority queue, failed jobs are retried according to per-job-kind retry policies, and every completed run — success or exhausted failure — is collected into a typed run report.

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
| Discriminated union (`Job` with 3 variants) | `Job` type definition, `recordOutcome` narrowing |
| Branded primitive types (`JobId`, `AttemptCount`) | `makeJobId`, `makeAttemptCount`, `QueuedJob` fields |
| Generic interface (`QueuedJob<J extends Job>`) | `QueuedJob`, `enqueue`, `dequeue`, `recordOutcome` signatures |
| Union literal type (`Priority`) | `QueuedJob.priority`, `dequeue` sorting logic |
| Discriminated union for outcomes (`JobOutcome`, `RunRecord`) | `recordOutcome` switch/narrowing, `RunReport.records` |
| `Extract<>` utility type | Test harness `makeEmailJob` / `makeExportJob` helpers |
| `readonly` fields & arrays | `RunReport.records`, payload interfaces |
| Exhaustive conditional branching without `any` | `dequeue` priority sort, `recordOutcome` retry logic |

## Bonus

Extend `RunReport` with a per-kind breakdown using a mapped type `Record<Job["kind"], { completed: number; exhausted: number }>` and populate it inside `getReport`.
