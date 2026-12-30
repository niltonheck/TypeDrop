// ============================================================
// Typed Job Scheduler: Task Queues, Dependency Graphs & Execution Report
// ============================================================
// REQUIREMENTS (implement everything marked TODO)
//
// 1. Branded types: JobId and WaveIndex must be distinct branded strings/numbers
//    so they cannot be accidentally swapped.
//
// 2. RetryPolicy is a discriminated union:
//    - { kind: "none" }
//    - { kind: "fixed";       attempts: number; delayMs: number }
//    - { kind: "exponential"; attempts: number; baseDelayMs: number; maxDelayMs: number }
//
// 3. Job<TPayload> is a generic interface containing:
//    - id: JobId
//    - name: string
//    - payload: TPayload
//    - dependsOn: ReadonlyArray<JobId>   // IDs of jobs that must finish first
//    - retryPolicy: RetryPolicy
//    - timeoutMs: number
//
// 4. JobOutcome is a discriminated union keyed on "status":
//    - { status: "succeeded"; jobId: JobId; durationMs: number; attempts: number }
//    - { status: "failed";    jobId: JobId; durationMs: number; attempts: number; error: string }
//    - { status: "skipped";   jobId: JobId; reason: "dependency_failed" | "timeout" }
//
// 5. ExecutionWave holds:
//    - index: WaveIndex
//    - jobIds: ReadonlyArray<JobId>      // jobs in this wave (no unresolved deps)
//
// 6. ExecutionReport holds:
//    - totalJobs:     number
//    - totalWaves:    number
//    - succeeded:     number
//    - failed:        number
//    - skipped:       number
//    - totalDurationMs: number           // sum of all individual job durationMs (skipped = 0)
//    - outcomeByJob:  ReadonlyMap<JobId, JobOutcome>
//    - waveBreakdown: ReadonlyArray<WaveReport>
//
// 7. WaveReport holds:
//    - waveIndex:  WaveIndex
//    - succeeded:  number
//    - failed:     number
//    - skipped:    number
//    - durationMs: number                // wall-clock time for the wave (max of job durations)
//
// ============================================================
// TASK A — buildJobId / buildWaveIndex
// TODO: Implement two constructor helpers that stamp plain values with their brand.
// ============================================================

declare const __jobIdBrand: unique symbol;
declare const __waveIndexBrand: unique symbol;

export type JobId     = string & { readonly [__jobIdBrand]:     never };
export type WaveIndex = number & { readonly [__waveIndexBrand]: never };

export function buildJobId(raw: string): JobId {
  // TODO
  throw new Error("not implemented");
}

export function buildWaveIndex(raw: number): WaveIndex {
  // TODO
  throw new Error("not implemented");
}

// ============================================================
// TASK B — Core types (no implementation needed; fill in the shapes)
// ============================================================

export type RetryPolicy =
  // TODO: discriminated union — none | fixed | exponential
  never;

export interface Job<TPayload> {
  // TODO: id, name, payload, dependsOn, retryPolicy, timeoutMs
}

export type JobOutcome =
  // TODO: discriminated union — succeeded | failed | skipped
  never;

export interface ExecutionWave {
  // TODO
}

export interface WaveReport {
  // TODO
}

export interface ExecutionReport {
  // TODO
}

// ============================================================
// TASK C — resolveDependencies
// TODO: Accept a list of jobs (unknown payload → use a bounded generic or
//       unknown), perform a topological sort (Kahn's algorithm recommended),
//       and return an ordered array of ExecutionWave.
//
// Rules:
//   - Jobs with no unresolved deps form wave 0.
//   - Each subsequent wave contains jobs whose deps all appear in earlier waves.
//   - Throw a TypeError with message "Cycle detected" if a cycle exists.
//   - Throw a TypeError with message "Unknown dependency: <id>" if a dep ID
//     is not present in the provided job list.
// ============================================================

export function resolveDependencies(
  jobs: ReadonlyArray<Job<unknown>>
): ReadonlyArray<ExecutionWave> {
  // TODO
  throw new Error("not implemented");
}

// ============================================================
// TASK D — simulateJobRun
// TODO: Given a job and a forced outcome descriptor, return a JobOutcome.
//       This is the per-job "executor" used by runScheduler below.
//
// The ForcedOutcome type (provided) lets tests control results deterministically.
// ============================================================

export type ForcedOutcome =
  | { result: "succeed"; durationMs: number }
  | { result: "fail";    durationMs: number; error: string }
  | { result: "timeout" };

export function simulateJobRun(
  job: Job<unknown>,
  forced: ForcedOutcome
): JobOutcome {
  // TODO:
  // - "succeed" → succeeded outcome; attempts = 1 (no retries needed)
  // - "fail"    → respect retryPolicy to compute total attempts consumed:
  //                 "none"        → attempts = 1
  //                 "fixed"       → attempts = policy.attempts
  //                 "exponential" → attempts = policy.attempts
  //               return failed outcome
  // - "timeout" → skipped outcome with reason "timeout"
  throw new Error("not implemented");
}

// ============================================================
// TASK E — runScheduler
// TODO: Wire everything together.
//
// Parameters:
//   jobs         — the full job list
//   outcomeMap   — a Map<JobId, ForcedOutcome> controlling each job's result
//   concurrency  — max jobs to "run" simultaneously within a wave
//                  (use Promise.all in batches of `concurrency`)
//
// Algorithm:
//   1. Call resolveDependencies to get waves.
//   2. For each wave (in order):
//        a. Identify which jobs in this wave should be SKIPPED because a job
//           they depend on (transitively or directly) has status "failed" or
//           "skipped". Use reason "dependency_failed".
//        b. Run non-skipped jobs in batches of `concurrency` via Promise.all,
//           calling simulateJobRun for each.
//        c. Collect all outcomes; build a WaveReport for this wave.
//   3. Build and return the final ExecutionReport.
//
// Notes:
//   - If a JobId has no entry in outcomeMap, treat it as
//     { result: "succeed", durationMs: 0 }.
//   - The wall-clock durationMs for a wave = max(durationMs) across
//     non-skipped jobs in that wave (0 if all skipped).
// ============================================================

export async function runScheduler(
  jobs: ReadonlyArray<Job<unknown>>,
  outcomeMap: ReadonlyMap<JobId, ForcedOutcome>,
  concurrency: number
): Promise<ExecutionReport> {
  // TODO
  throw new Error("not implemented");
}

// ============================================================
// TASK F — summariseRetries
// TODO: Given a completed ExecutionReport, return a Record mapping each
//       RetryPolicy["kind"] to the total number of EXTRA attempts consumed
//       (i.e. attempts - 1) across all failed jobs that used that policy kind.
//
// Return type must be: Record<RetryPolicy["kind"], number>
// Only failed outcomes contribute; succeeded and skipped are ignored.
// ============================================================

export function summariseRetries(
  report: ExecutionReport,
  jobs: ReadonlyArray<Job<unknown>>
): Record<RetryPolicy["kind"], number> {
  // TODO
  throw new Error("not implemented");
}
