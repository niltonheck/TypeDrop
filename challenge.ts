// ============================================================
// Typed Workout Log: Exercise Sets, Personal Records & Weekly Summary
// ============================================================
// REQUIREMENTS (read all before coding)
//
// 1. Branded primitive types
//    - `Kg`      — a branded number representing weight in kilograms
//    - `Reps`    — a branded number representing repetition count
//    - `Volume`  — a branded number representing total volume (kg × reps, summed)
//    Brand helpers `toKg`, `toReps`, and `toVolume` must enforce non-negative values
//    at runtime (throw if negative) and return the correct branded type.
//
// 2. Exercise variant (discriminated union `Exercise`)
//    Each exercise has a `kind` discriminant and its own extra fields:
//    - "barbell"    → { kind: "barbell";   name: string; barWeight: Kg }
//    - "dumbbell"   → { kind: "dumbbell";  name: string; dumbbellWeight: Kg }
//    - "bodyweight" → { kind: "bodyweight"; name: string; assistWeight?: Kg }
//      (assistWeight is negative assistance, e.g. from a band — still stored as Kg)
//    - "machine"    → { kind: "machine";   name: string; stackWeight: Kg }
//
// 3. `WorkoutSet` — a single recorded set
//    Fields:
//    - `exercise`  : Exercise
//    - `reps`      : Reps
//    - `weight`    : Kg        (the effective load lifted for this set)
//    - `timestamp` : Date
//
// 4. `WorkoutSession` — a full training session
//    Fields:
//    - `id`       : string
//    - `date`     : Date
//    - `sets`     : readonly WorkoutSet[]
//
// 5. `PersonalRecord` — a PR entry
//    Fields:
//    - `exerciseName` : string
//    - `weight`       : Kg
//    - `reps`         : Reps
//    - `achievedAt`   : Date
//
// 6. `WeeklySummary` — output of `summariseWeek`
//    Fields:
//    - `weekStart`     : Date           (Monday of the week, 00:00:00 local)
//    - `sessionCount`  : number
//    - `totalVolume`   : Volume         (sum of weight × reps for every set)
//    - `newPRs`        : readonly PersonalRecord[]
//
// 7. PRRecord store type
//    Define `PRStore` as:
//      Record<string, { weight: Kg; reps: Reps } | undefined>
//    This maps exerciseName → best-known single-set performance.
//
// ------------------------------------------------------------
// FUNCTIONS TO IMPLEMENT
// ------------------------------------------------------------
//
// A. Brand helpers (already typed for you — implement the bodies)
//    export function toKg(n: number): Kg
//    export function toReps(n: number): Reps
//    export function toVolume(n: number): Volume
//
// B. `setVolume(set: WorkoutSet): Volume`
//    Returns weight × reps as a Volume.
//
// C. `detectPR(set: WorkoutSet, store: PRStore): PersonalRecord | null`
//    A set is a PR when EITHER:
//      - no previous entry exists for that exercise name, OR
//      - set.weight > stored.weight, OR
//      - set.weight === stored.weight AND set.reps > stored.reps
//    When a PR is detected, return a fully-typed PersonalRecord.
//    This function must NOT mutate `store`.
//
// D. `buildPRStore(sessions: readonly WorkoutSession[]): PRStore`
//    Processes sessions in chronological order and returns a PRStore
//    reflecting the best set seen for each exercise across all sessions.
//    Tip: use `detectPR` internally.
//
// E. `getWeekStart(date: Date): Date`
//    Returns a new Date set to the Monday 00:00:00 local time of the
//    week that contains `date`.
//    Monday = day index 1; Sunday (index 0) counts as the PREVIOUS week's end.
//
// F. `summariseWeek(sessions: readonly WorkoutSession[], priorPRStore: PRStore): WeeklySummary`
//    - Accepts sessions that ALL fall within the same calendar week.
//    - `priorPRStore` contains PRs from BEFORE this week (do not count those as new).
//    - Returns a WeeklySummary where:
//        • weekStart    = getWeekStart of the earliest session date
//        • sessionCount = number of sessions
//        • totalVolume  = sum of setVolume across every set in every session
//        • newPRs       = PRs first achieved during these sessions
//          (a PR is "new" if detectPR returns non-null when checked against
//           the priorPRStore PLUS any PRs already found earlier in the same week)
//
// ------------------------------------------------------------
// TYPE STUBS — do not change signatures
// ------------------------------------------------------------

declare const __kg__: unique symbol;
declare const __reps__: unique symbol;
declare const __volume__: unique symbol;

export type Kg     = number & { readonly [__kg__]: true };
export type Reps   = number & { readonly [__reps__]: true };
export type Volume = number & { readonly [__volume__]: true };

export function toKg(n: number): Kg {
  // TODO: throw RangeError if n < 0, then return branded value
  throw new Error("Not implemented");
}

export function toReps(n: number): Reps {
  // TODO: throw RangeError if n < 0, then return branded value
  throw new Error("Not implemented");
}

export function toVolume(n: number): Volume {
  // TODO: throw RangeError if n < 0, then return branded value
  throw new Error("Not implemented");
}

export type Exercise =
  | { kind: "barbell";    name: string; barWeight: Kg }
  | { kind: "dumbbell";   name: string; dumbbellWeight: Kg }
  | { kind: "bodyweight"; name: string; assistWeight?: Kg }
  | { kind: "machine";    name: string; stackWeight: Kg };

export interface WorkoutSet {
  exercise:  Exercise;
  reps:      Reps;
  weight:    Kg;
  timestamp: Date;
}

export interface WorkoutSession {
  id:   string;
  date: Date;
  sets: readonly WorkoutSet[];
}

export interface PersonalRecord {
  exerciseName: string;
  weight:       Kg;
  reps:         Reps;
  achievedAt:   Date;
}

export interface WeeklySummary {
  weekStart:    Date;
  sessionCount: number;
  totalVolume:  Volume;
  newPRs:       readonly PersonalRecord[];
}

export type PRStore = Record<string, { weight: Kg; reps: Reps } | undefined>;

export function setVolume(set: WorkoutSet): Volume {
  // TODO
  throw new Error("Not implemented");
}

export function detectPR(set: WorkoutSet, store: PRStore): PersonalRecord | null {
  // TODO
  throw new Error("Not implemented");
}

export function buildPRStore(sessions: readonly WorkoutSession[]): PRStore {
  // TODO
  throw new Error("Not implemented");
}

export function getWeekStart(date: Date): Date {
  // TODO
  throw new Error("Not implemented");
}

export function summariseWeek(
  sessions: readonly WorkoutSession[],
  priorPRStore: PRStore
): WeeklySummary {
  // TODO
  throw new Error("Not implemented");
}
