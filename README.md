# Typed Feature Flag Engine: Targeting Rules, Rollout Segments & Audit Log

**Difficulty:** Hard

## Scenario

You're building the evaluation core for a feature-flag platform (think LaunchDarkly lite). Product teams define flags with typed targeting rules — matching users by attributes, bucketing them into percentage rollouts, and overriding specific IDs — while the engine emits a fully-typed audit log entry for every evaluation so compliance teams can replay decisions.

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
| **Branded types** (`string & { __brand }`, `number & { __brand }`) | `FlagKey`, `UserId`, `Percentage`; brand constructors `toFlagKey` / `toUserId` / `toPercentage` |
| **Discriminated union** narrowing & exhaustive switch | `TargetingRule` union; `matchRule` must handle all 4 variants with no fallthrough |
| **Mapped types** (`[P in K]: boolean`) | `EvaluationMap<K extends string>` — replace `unknown` with correct mapped type |
| **Generic functions with constrained type params** | `evaluateAll<K extends FlagKey>` — return type must be `EvaluationMap<K>` |
| **`satisfies` / structural narrowing** | `EvaluationReason["kind"]` as key type for `reasonCounts`; using `Record<EvaluationReason["kind"], number>` |
| **Interface design & readonly** | `FeatureFlag`, `UserContext`, `EvaluationResult`, `AuditLog`, `FlagStats` — all deeply readonly |
| **Single-pass aggregation with `Map`** | `aggregateStats` — one iteration, per-flag accumulator, `trueRate` rounding |
| **Pure deterministic hashing** | `bucket(userId)` — djb2-style, must be stable and return `[0, 100)` |
| **Typed error hierarchies / validation** | Brand constructors throw `TypeError` on invalid input; `toPercentage` enforces `[0, 100]` |
| **Template literal / union key types** | `EvaluationReason["kind"]` used as `Record` key — compiler enforces all three variants present |

## Bonus

Extend `evaluateAll` to accept an optional `overrides: Partial<EvaluationMap<K>>` parameter whose values short-circuit evaluation and are recorded in the audit log with a new `EvaluationReason` kind `"override"` — the compiler must enforce that override keys are a subset of `K`.
