// ============================================================
// Typed Job Queue: Priority Scheduling, Retry Policies & Run Report
// ============================================================
// REQUIREMENTS
// 1. Define a discriminated union `Job` covering at least three job kinds:
//    "email", "imageResize", and "dataExport". Each variant must carry a
//    typed `payload` specific to that kind (see stubs below).
// 2. Brand the `JobId` and `AttemptCount` types so they cannot be
//    accidentally swapped or created from plain numbers / strings.
// 3. Define `Priority` as a union of the string literals:
//    "critical" | "high" | "normal" | "low"
// 4. Define `RetryPolicy` with fields:
//    - maxAttempts: AttemptCount
//    - backoffMs: number   (fixed delay between retries)
// 5. Define a `QueuedJob<J extends Job>` wrapper that pairs a job with its
//    Priority, current AttemptCount, and the RetryPolicy for that job kind.
// 6. Implement `enqueue`: adds a QueuedJob to the scheduler's internal queue.
// 7. Implement `dequeue`: removes and returns the highest-priority pending
//    job (critical > high > normal > low). Ties broken by insertion order
//    (FIFO). Returns `undefined` when the queue is empty.
// 8. Implement `recordOutcome`: given a QueuedJob and a `JobOutcome`
//    (discriminated union of "success" | "failure"), either:
//    - On "success": append a `RunRecord` with status "completed" to the report.
//    - On "failure" with attempts < maxAttempts: re-enqueue the job with
//      AttemptCount incremented by 1 (retry).
//    - On "failure" with attempts === maxAttempts: append a `RunRecord` with
//      status "exhausted" to the report.
// 9. Implement `getReport`: returns a `RunReport` containing:
//    - totalCompleted: number
//    - totalExhausted: number
//    - records: readonly RunRecord[]
// 10. No `any`, no type assertions (`as`), no non-null assertions (`!`).
// ============================================================

// --- Branded primitives ---

export type JobId = string & { readonly __brand: "JobId" };
export type AttemptCount = number & { readonly __brand: "AttemptCount" };

/** Helper to create a branded JobId (already implemented for you). */
export function makeJobId(raw: string): JobId {
  return raw as JobId; // sole permitted cast — it's in the scaffold
}

/** Helper to create a branded AttemptCount (already implemented for you). */
export function makeAttemptCount(n: number): AttemptCount {
  return n as AttemptCount; // sole permitted cast — it's in the scaffold
}

// --- Job payload shapes ---

export interface EmailPayload {
  readonly to: string;
  readonly subject: string;
  readonly bodyHtml: string;
}

export interface ImageResizePayload {
  readonly sourceUrl: string;
  readonly targetWidthPx: number;
  readonly targetHeightPx: number;
}

export interface DataExportPayload {
  readonly userId: string;
  readonly format: "csv" | "json" | "parquet";
}

// --- TODO 1: Define the discriminated union `Job` ---
// Each variant must have:
//   - kind: <literal>
//   - id: JobId
//   - payload: <the matching payload interface above>

export type Job = TODO; // replace TODO

// --- TODO 2: Define `Priority` ---

export type Priority = TODO; // replace TODO

// --- TODO 3: Define `RetryPolicy` ---

export interface RetryPolicy {
  // TODO
}

// --- TODO 4: Define `QueuedJob<J extends Job>` ---

export interface QueuedJob<J extends Job> {
  // TODO — must include: job, priority, attempts, retryPolicy
}

// --- TODO 5: Define `JobOutcome` discriminated union ---
// Variants: { status: "success" } | { status: "failure"; reason: string }

export type JobOutcome = TODO; // replace TODO

// --- TODO 6: Define `RunRecord` ---
// Must capture: jobId, kind, finalStatus ("completed" | "exhausted"),
// totalAttempts, and (for exhausted) the last failure reason.
// Hint: a discriminated union on finalStatus keeps the types precise.

export type RunRecord = TODO; // replace TODO

// --- TODO 7: Define `RunReport` ---

export interface RunReport {
  readonly totalCompleted: number;
  readonly totalExhausted: number;
  readonly records: readonly RunRecord[];
}

// --- TODO 8: Implement the JobScheduler class ---

export class JobScheduler {
  // TODO: private fields for the queue and the accumulated run records

  enqueue<J extends Job>(job: QueuedJob<J>): void {
    // TODO
  }

  dequeue(): QueuedJob<Job> | undefined {
    // TODO
    // Priority order: critical > high > normal > low
    // Ties: FIFO (insertion order)
  }

  recordOutcome<J extends Job>(
    queuedJob: QueuedJob<J>,
    outcome: JobOutcome
  ): void {
    // TODO
    // success  → append RunRecord with finalStatus "completed"
    // failure + attempts < maxAttempts → re-enqueue with attempts + 1
    // failure + attempts === maxAttempts → append RunRecord with finalStatus "exhausted"
  }

  getReport(): RunReport {
    // TODO
  }
}
