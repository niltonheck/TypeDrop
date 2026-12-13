# Typed Job Board: Posting Lifecycle, Applicant Pipeline & Hiring Funnel Stats

**Difficulty:** Medium

## Scenario

You're building the core logic for a job-board platform. Recruiters publish typed job postings, candidates apply and move through a multi-stage hiring pipeline, and the platform surfaces funnel statistics per posting — the compiler must enforce every posting state, pipeline stage transition, applicant shape, and stat entry.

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
| Discriminated union types | `Applicant` — `stage: "rejected"` branch carries `rejectionReason`; other branches carry only `stage` |
| Conditional types (`NextPostingStatus`, `NextPipelineStage`) | Used to enforce legal forward-only transitions at the type level |
| Generic functions with constrained type params | `transitionPosting<S extends PostingStatus>`, `advanceApplicant<S extends ...>` |
| Return-type narrowing via conditional types | Return types of `transitionPosting` and `advanceApplicant` resolve to the precise next-stage type |
| `Record<K, V>` utility type | `StageCounts = Record<PipelineStage, number>` — every stage must be present |
| `Exclude<T, U>` utility type | `Exclude<PipelineStage, "hired" \| "rejected">` restricts advanceable stages |
| `Extract<T, U>` utility type | Used in test harness to narrow the rejected applicant for `rejectionReason` access |
| Single-pass aggregation with `reduce` | `buildFunnelStats` — count applicants per stage in one pass |
| Strict null / undefined handling | `headcount: number \| undefined`; `conversionRate` guarded against zero division |
| `satisfies` or exhaustive stage mapping | Implementing the stage-to-next-stage map without falling through to `any` |


## Bonus

Extend buildFunnelStats to also return a stageConversionRates map showing the drop-off rate between each consecutive pair of stages (e.g., screening / applied, interview / screening, …).
