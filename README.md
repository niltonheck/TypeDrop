# Typed Workout Log: Exercise Sets, Personal Records & Weekly Summary

**Difficulty:** Easy

## Scenario

You're building the core logic for a fitness-tracking app. Athletes log typed workout sessions with individual exercise sets, the app detects when a new personal record (PR) is set for any lift, and a weekly summary rolls up total volume and flags every PR achieved — the compiler must enforce every set shape, weight brand, rep count brand, exercise variant, and summary field.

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
| Branded primitive types (`unique symbol`) | `Kg`, `Reps`, `Volume` type definitions |
| Runtime validation of branded helpers | `toKg`, `toReps`, `toVolume` — RangeError on negative |
| Discriminated union narrowing | `Exercise` union with `kind` discriminant |
| `readonly` arrays on interface fields | `WorkoutSession.sets`, `WeeklySummary.newPRs` |
| `Record<K, V \| undefined>` utility type | `PRStore` definition |
| Pure function design (no mutation) | `detectPR` must not mutate its `store` argument |
| Chronological aggregation with accumulator | `buildPRStore` processes sessions in order |
| Date arithmetic (day-of-week math) | `getWeekStart` Monday calculation |
| Multi-pass aggregation with running state | `summariseWeek` threads a growing PRStore through sets |
| `satisfies` / strict null checks | Optional `assistWeight?` on bodyweight exercise |

## Bonus

Extend `summariseWeek` to also return a `topExercise` field — the exercise name with the highest total volume across the week — breaking ties alphabetically.
