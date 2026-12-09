// =============================================================================
// challenge.test.ts — Workflow Engine test harness
// =============================================================================
import {
  buildExecutionOrder,
  runWorkflow,
  summariseRun,
  stepId,
  runId,
  sleep,
  type Workflow,
  type StepDef,
  type StepResult,
  type TelemetryEvent,
  type WorkflowRun,
  type RunSummary,
  type CycleError,
} from "./challenge";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function assert(condition: boolean, msg: string): void {
  if (!condition) {
    console.error(`❌ FAIL: ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✅ PASS: ${msg}`);
  }
}

// ---------------------------------------------------------------------------
// Mock step factory
// ---------------------------------------------------------------------------
function makeStep<I, O>(
  id: string,
  dependsOn: string[],
  handler: (input: I) => Promise<O>,
  maxRetries = 0,
  delayMs = 0
): StepDef<I, O> {
  return {
    id: stepId(id),
    dependsOn: dependsOn.map(stepId),
    retry: { maxRetries, delayMs },
    run: handler,
  };
}

// ---------------------------------------------------------------------------
// TEST 1: buildExecutionOrder — linear chain A → B → C
// ---------------------------------------------------------------------------
{
  const workflow: Workflow = {
    steps: [
      makeStep("C", ["B"], async () => "c"),
      makeStep("A", [],    async () => "a"),
      makeStep("B", ["A"], async () => "b"),
    ],
  };

  const result = buildExecutionOrder(workflow);
  const isCycleError = (r: typeof result): r is CycleError =>
    typeof r === "object" && !Array.isArray(r) && r.kind === "CycleError";

  assert(!isCycleError(result), "Linear chain: no cycle detected");

  if (!isCycleError(result)) {
    const idxA = result.indexOf(stepId("A"));
    const idxB = result.indexOf(stepId("B"));
    const idxC = result.indexOf(stepId("C"));
    assert(idxA < idxB && idxB < idxC, "Linear chain: A before B before C");
  }
}

// ---------------------------------------------------------------------------
// TEST 2: buildExecutionOrder — cycle detection (A → B → C → A)
// ---------------------------------------------------------------------------
{
  const workflow: Workflow = {
    steps: [
      makeStep("A", ["C"], async () => "a"),
      makeStep("B", ["A"], async () => "b"),
      makeStep("C", ["B"], async () => "c"),
    ],
  };

  const result = buildExecutionOrder(workflow);
  const isCycleError = (r: typeof result): r is CycleError =>
    typeof r === "object" && !Array.isArray(r) && r.kind === "CycleError";

  assert(isCycleError(result), "Cycle A→B→C→A is detected and returns CycleError");
}

// ---------------------------------------------------------------------------
// TEST 3: runWorkflow — happy path, telemetry & summariseRun
// ---------------------------------------------------------------------------
(async () => {
  let fetchCalled = false;

  const workflow: Workflow = {
    steps: [
      makeStep<Record<string, unknown>, { userId: number }>(
        "fetch-user",
        [],
        async (_input) => {
          fetchCalled = true;
          return { userId: 42 };
        }
      ),
      makeStep<Record<string, unknown>, { total: number }>(
        "fetch-orders",
        ["fetch-user"],
        async (_input) => ({ total: 7 })
      ),
      makeStep<Record<string, unknown>, { report: string }>(
        "build-report",
        ["fetch-user", "fetch-orders"],
        async (_input) => ({ report: "done" })
      ),
    ],
  };

  const run = await runWorkflow(workflow);
  const summary = summariseRun(run);

  assert(fetchCalled, "Happy path: fetch-user handler was called");
  assert(summary.succeeded === 3, `Happy path: all 3 steps succeeded (got ${summary.succeeded})`);
  assert(summary.failed === 0,    "Happy path: no failures");
  assert(summary.skipped === 0,   "Happy path: no skips");
  assert(
    summary.totalDurationMs >= 0,
    `Happy path: totalDurationMs is non-negative (got ${summary.totalDurationMs})`
  );

  const completedEvent = run.telemetry.find((e) => e.kind === "run-completed");
  assert(completedEvent !== undefined, "Happy path: run-completed event emitted");
})();

// ---------------------------------------------------------------------------
// TEST 4: runWorkflow — retry then succeed
// ---------------------------------------------------------------------------
(async () => {
  let attempts = 0;

  const workflow: Workflow = {
    steps: [
      makeStep<Record<string, unknown>, string>(
        "flaky",
        [],
        async () => {
          attempts++;
          if (attempts < 3) throw new Error("transient");
          return "ok";
        },
        /* maxRetries */ 3,
        /* delayMs    */ 0
      ),
    ],
  };

  const run = await runWorkflow(workflow);
  const result = run.results[stepId("flaky")];

  assert(result.status === "success", `Retry: step eventually succeeds (status=${result.status})`);
  assert(attempts === 3, `Retry: handler called 3 times (got ${attempts})`);

  if (result.status === "success") {
    assert(result.attempts === 3, `Retry: attempts recorded as 3 (got ${result.attempts})`);
  }
})();

// ---------------------------------------------------------------------------
// TEST 5: runWorkflow — dependency failure causes downstream skip
// ---------------------------------------------------------------------------
(async () => {
  const workflow: Workflow = {
    steps: [
      makeStep<Record<string, unknown>, never>(
        "root",
        [],
        async () => { throw new Error("root fails"); },
        /* maxRetries */ 0
      ),
      makeStep<Record<string, unknown>, string>(
        "child",
        ["root"],
        async () => "should not run"
      ),
      makeStep<Record<string, unknown>, string>(
        "grandchild",
        ["child"],
        async () => "should not run either"
      ),
    ],
  };

  const run = await runWorkflow(workflow);
  const summary = summariseRun(run);

  assert(summary.failed  === 1, `Skip cascade: 1 failure (got ${summary.failed})`);
  assert(summary.skipped === 2, `Skip cascade: 2 skipped  (got ${summary.skipped})`);
  assert(
    summary.failedStepIds.includes(stepId("root")),
    "Skip cascade: root is in failedStepIds"
  );
})();
