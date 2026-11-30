// ============================================================
// Typed Workflow Engine: DAG Execution, Typed Step Runners
// & Execution Trace
// ============================================================
// REQUIREMENTS
// 1. Define a discriminated union `WorkflowStep` covering four
//    step kinds: "http", "transform", "condition", and "delay".
// 2. Define a `WorkflowDefinition` that holds a list of steps
//    and an explicit dependency map (step id → ids it depends on).
// 3. Implement `validateDAG` — returns a Result<TopologicalOrder, CycleError>
//    where TopologicalOrder is a branded string[] of step ids in
//    safe execution order and CycleError carries the offending ids.
// 4. Define a `StepRunner<K extends StepKind>` generic that maps
//    each step kind to its typed async handler signature, receiving
//    the resolved outputs of upstream steps as its second argument.
// 5. Implement `buildStepRegistry` — accepts an object whose keys
//    are StepKind literals and values satisfy their StepRunner
//    contract (use `satisfies`), returning a sealed registry.
// 6. Implement `executeWorkflow` — resolves steps in topological
//    order, runs independent steps concurrently with Promise.all,
//    threads each step's output to its dependants, and resolves
//    with a `WorkflowTrace` (per-step status, output, duration,
//    and a top-level summary).
// 7. No `any`, no `as`, no non-null assertions.
// ============================================================

// ── Branded primitive ────────────────────────────────────────

declare const __brand: unique symbol;
type Brand<T, B> = T & { readonly [__brand]: B };

// ── Step kinds ───────────────────────────────────────────────

export type StepKind = "http" | "transform" | "condition" | "delay";

// ── Step definitions (discriminated union) ───────────────────

export type HttpStep = {
  readonly kind: "http";
  readonly id: string;
  readonly url: string;
  readonly method: "GET" | "POST" | "PUT" | "DELETE";
  readonly body?: Record<string, unknown>;
};

export type TransformStep = {
  readonly kind: "transform";
  readonly id: string;
  /** JSONPath-style dot-notation key to pluck from upstream output */
  readonly inputKey: string;
  readonly operation: "uppercase" | "lowercase" | "stringify" | "parseNumber";
};

export type ConditionStep = {
  readonly kind: "condition";
  readonly id: string;
  /** Key from upstream output to evaluate */
  readonly inputKey: string;
  readonly operator: "eq" | "gt" | "lt" | "includes";
  readonly comparand: string | number;
};

export type DelayStep = {
  readonly kind: "delay";
  readonly id: string;
  readonly durationMs: number;
};

export type WorkflowStep =
  | HttpStep
  | TransformStep
  | ConditionStep
  | DelayStep;

// ── Workflow definition ───────────────────────────────────────

export type DependencyMap = Record<string, readonly string[]>;

export type WorkflowDefinition = {
  readonly id: string;
  readonly steps: readonly WorkflowStep[];
  /** stepId → list of stepIds that must complete first */
  readonly dependencies: DependencyMap;
};

// ── Topological order (branded) ───────────────────────────────

export type TopologicalOrder = Brand<readonly string[], "TopologicalOrder">;

// ── Result / error types ──────────────────────────────────────

export type CycleError = {
  readonly kind: "CycleError";
  readonly involvedIds: readonly string[];
};

export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

// ── Step output shapes ────────────────────────────────────────

export type HttpStepOutput = {
  readonly status: number;
  readonly body: Record<string, unknown>;
};

export type TransformStepOutput = {
  readonly result: string | number;
};

export type ConditionStepOutput = {
  readonly passed: boolean;
};

export type DelayStepOutput = {
  readonly sleptMs: number;
};

/** Union of all possible step outputs */
export type StepOutput =
  | HttpStepOutput
  | TransformStepOutput
  | ConditionStepOutput
  | DelayStepOutput;

/** Map of resolved upstream outputs keyed by step id */
export type UpstreamOutputs = Readonly<Record<string, StepOutput>>;

// ── StepRunner generic ────────────────────────────────────────

/**
 * TODO: Define `StepRunner<K extends StepKind>` as a generic type
 * that maps each K to an async function:
 *   (step: <the Step type for K>, upstream: UpstreamOutputs) => Promise<<the Output type for K>>
 *
 * Hint: use a conditional type (or mapped interface + lookup) to
 * resolve both the Step variant and the Output variant from K.
 */
export type StepKindToStep = {
  http: HttpStep;
  transform: TransformStep;
  condition: ConditionStep;
  delay: DelayStep;
};

export type StepKindToOutput = {
  http: HttpStepOutput;
  transform: TransformStepOutput;
  condition: ConditionStepOutput;
  delay: DelayStepOutput;
};

// TODO: Define StepRunner<K extends StepKind>
export type StepRunner<K extends StepKind> = /* your definition here */ never;

// ── Step registry ─────────────────────────────────────────────

/**
 * TODO: Define `StepRegistry` as the type returned by
 * `buildStepRegistry` — a mapped type over StepKind where each
 * key holds the correctly-typed StepRunner for that kind.
 */
export type StepRegistry = {
  [K in StepKind]: StepRunner<K>;
};

// ── Execution trace ───────────────────────────────────────────

export type StepStatus = "pending" | "running" | "success" | "failed" | "skipped";

export type StepTrace<K extends StepKind = StepKind> = {
  readonly stepId: string;
  readonly kind: K;
  readonly status: StepStatus;
  readonly output: StepKindToOutput[K] | null;
  readonly durationMs: number;
  readonly error: string | null;
};

export type WorkflowTrace = {
  readonly workflowId: string;
  readonly steps: readonly StepTrace[];
  readonly summary: {
    readonly total: number;
    readonly succeeded: number;
    readonly failed: number;
    readonly skipped: number;
    readonly totalDurationMs: number;
  };
};

// ── Function stubs ────────────────────────────────────────────

/**
 * REQUIREMENT 3
 * Validates the workflow DAG for cycles using DFS.
 * Returns the topological execution order on success,
 * or a CycleError naming the involved step ids on failure.
 */
export function validateDAG(
  workflow: WorkflowDefinition
): Result<TopologicalOrder, CycleError> {
  // TODO: implement Kahn's algorithm or DFS-based topological sort.
  // Cast your final string[] to TopologicalOrder only via the Brand helper —
  // do NOT use `as`.
  throw new Error("Not implemented");
}

/**
 * REQUIREMENT 5
 * Accepts a runner map whose keys are StepKind literals and values
 * satisfy their StepRunner contract. Returns a sealed StepRegistry.
 * Use the `satisfies` operator on the input parameter.
 */
export function buildStepRegistry(
  runners: StepRegistry
): StepRegistry {
  // TODO: validate that all four kinds are present, then return the registry.
  throw new Error("Not implemented");
}

/**
 * REQUIREMENT 6
 * Executes the workflow:
 *   a. Call validateDAG; if it fails, reject with the CycleError.
 *   b. Walk the topological order in waves (a "wave" = all steps
 *      whose dependencies are already resolved).
 *   c. Run each wave concurrently with Promise.all.
 *   d. Pass resolved upstream outputs to each step's runner.
 *   e. Collect a StepTrace for every step (success or failure).
 *   f. Return a WorkflowTrace with per-step traces + summary.
 */
export async function executeWorkflow(
  workflow: WorkflowDefinition,
  registry: StepRegistry
): Promise<WorkflowTrace> {
  // TODO: implement wave-based concurrent DAG execution.
  throw new Error("Not implemented");
}

// ── Branded constructor helper (you may use this) ─────────────

export function makeTopologicalOrder(
  ids: readonly string[]
): TopologicalOrder {
  // This is the ONE place a cast is permitted — isolated here so
  // the rest of the codebase stays assertion-free.
  return ids as TopologicalOrder;
}
