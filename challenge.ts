// =============================================================================
// Typed Workflow Engine: DAG Execution, Step Retries & Run Telemetry
// =============================================================================
// REQUIREMENTS
// 1. Define the branded types: StepId, RunId
// 2. Complete the discriminated-union StepResult<T> (Success | Failure | Skipped)
// 3. Complete the discriminated-union TelemetryEvent (StepStarted | StepSucceeded |
//    StepFailed | StepSkipped | RunCompleted)
// 4. Implement `buildExecutionOrder` — topological sort that returns StepId[]
//    or a CycleError when the DAG contains a cycle.
// 5. Implement `runWorkflow` — executes steps in dependency order, respects retry
//    policies, skips steps whose dependencies failed, collects telemetry, and
//    returns a WorkflowRun.
// 6. Implement `summariseRun` — reduces a WorkflowRun into a RunSummary with
//    per-status counts, total duration, and the ids of any failed steps.
// =============================================================================

// ---------------------------------------------------------------------------
// § 1  Branded primitives
// ---------------------------------------------------------------------------

declare const __brand: unique symbol;
type Brand<T, B> = T & { readonly [__brand]: B };

/** Opaque identifier for a workflow step. */
export type StepId = Brand<string, "StepId">;
/** Opaque identifier for a single workflow run. */
export type RunId  = Brand<string, "RunId">;

export const stepId = (s: string): StepId => s as StepId;
export const runId  = (s: string): RunId  => s as RunId;

// ---------------------------------------------------------------------------
// § 2  Step definition
// ---------------------------------------------------------------------------

export interface RetryPolicy {
  /** Maximum number of additional attempts after the first failure. */
  maxRetries: number;
  /** Fixed delay between retries in milliseconds. */
  delayMs: number;
}

/**
 * A single node in the workflow DAG.
 * `I` = the shape of data the step receives as input.
 * `O` = the shape of data the step produces on success.
 */
export interface StepDef<I, O> {
  id: StepId;
  /** IDs of steps whose outputs must be available before this step runs. */
  dependsOn: StepId[];
  retry: RetryPolicy;
  /**
   * The step's async handler. Receives the merged outputs of all dependency
   * steps as its `input` argument. Must resolve with `O` or throw on failure.
   */
  run: (input: I) => Promise<O>;
}

// ---------------------------------------------------------------------------
// § 3  Step result  (discriminated union)
// ---------------------------------------------------------------------------

// TODO: Define StepResult<T> as a discriminated union with three members:
//   • { status: "success"; value: T; attempts: number }
//   • { status: "failure"; error: string; attempts: number }
//   • { status: "skipped"; reason: "dependency-failed" }
export type StepResult<T> = never; // ← replace with your union

// ---------------------------------------------------------------------------
// § 4  Telemetry events  (discriminated union)
// ---------------------------------------------------------------------------

// TODO: Define TelemetryEvent as a discriminated union:
//   • { kind: "step-started";    stepId: StepId; attempt: number; ts: number }
//   • { kind: "step-succeeded";  stepId: StepId; attempt: number; ts: number; durationMs: number }
//   • { kind: "step-failed";     stepId: StepId; attempt: number; ts: number; error: string; willRetry: boolean }
//   • { kind: "step-skipped";    stepId: StepId; ts: number }
//   • { kind: "run-completed";   runId: RunId;   ts: number; durationMs: number }
export type TelemetryEvent = never; // ← replace with your union

// ---------------------------------------------------------------------------
// § 5  Workflow & run types
// ---------------------------------------------------------------------------

/**
 * A workflow is a collection of steps.
 * We use `unknown` for I/O here because a real DAG mixes many step types;
 * the per-step generics are enforced at definition time.
 */
export interface Workflow {
  steps: ReadonlyArray<StepDef<unknown, unknown>>;
}

/** The completed record of one workflow execution. */
export interface WorkflowRun {
  runId: RunId;
  startedAt: number;
  finishedAt: number;
  /** Keyed by StepId string — the result for each step. */
  results: Record<string, StepResult<unknown>>;
  telemetry: TelemetryEvent[];
}

// ---------------------------------------------------------------------------
// § 6  Error types
// ---------------------------------------------------------------------------

export interface CycleError {
  kind: "CycleError";
  /** The step ids involved in the cycle (in detection order). */
  cycle: StepId[];
}

// ---------------------------------------------------------------------------
// § 7  Run summary
// ---------------------------------------------------------------------------

export interface RunSummary {
  runId: RunId;
  totalSteps: number;
  succeeded: number;
  failed: number;
  skipped: number;
  totalDurationMs: number;
  failedStepIds: StepId[];
}

// ---------------------------------------------------------------------------
// § 8  Functions to implement
// ---------------------------------------------------------------------------

/**
 * Topologically sorts the steps in `workflow`.
 *
 * Returns `StepId[]` (execution order) on success, or a `CycleError` if the
 * DAG contains a cycle.
 *
 * Requirements:
 * - Use Kahn's algorithm (or DFS-based topo-sort).
 * - A step must appear AFTER all steps listed in its `dependsOn`.
 * - If a step references a dependency id that doesn't exist in the workflow,
 *   treat it as a missing-node — you may throw a plain Error for this case.
 */
export function buildExecutionOrder(
  workflow: Workflow
): StepId[] | CycleError {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Executes the workflow end-to-end.
 *
 * Requirements:
 * - Call `buildExecutionOrder`; throw if it returns a CycleError.
 * - Execute steps sequentially in topological order (no parallelism needed).
 * - Before each attempt emit a "step-started" telemetry event.
 * - On success emit "step-succeeded"; on failure emit "step-failed"
 *   (set `willRetry: true` when retries remain).
 * - Retry up to `retry.maxRetries` additional times, waiting `retry.delayMs`
 *   between attempts (use the provided `sleep` helper).
 * - After exhausting retries, record a failure result.
 * - If ANY direct dependency of a step has status "failure" or "skipped",
 *   skip the step — emit "step-skipped" and record a skipped result.
 * - After all steps, emit "run-completed".
 * - Collect all outputs in `stepOutputs` (keyed by StepId string) and pass
 *   the merged output map as `input` to each step's `run` function so steps
 *   can read their dependencies' values.
 * - Generate `runId` via `runId(crypto.randomUUID())`.
 */
export async function runWorkflow(workflow: Workflow): Promise<WorkflowRun> {
  // TODO
  throw new Error("Not implemented");
}

/**
 * Reduces a completed WorkflowRun into a RunSummary.
 *
 * Requirements:
 * - Count steps by their result status.
 * - `totalDurationMs` = `finishedAt - startedAt`.
 * - `failedStepIds` must be sorted in topological order (the order they appear
 *   in `results` keys is fine — just preserve insertion order).
 */
export function summariseRun(run: WorkflowRun): RunSummary {
  // TODO
  throw new Error("Not implemented");
}

// ---------------------------------------------------------------------------
// § 9  Utility (provided — do not modify)
// ---------------------------------------------------------------------------

/** Resolves after `ms` milliseconds. */
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
