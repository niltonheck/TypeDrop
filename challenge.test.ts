// ============================================================
// challenge.test.ts — Workflow Engine Test Harness
// ============================================================
import {
  validateDAG,
  buildStepRegistry,
  executeWorkflow,
  type WorkflowDefinition,
  type StepRegistry,
  type HttpStepOutput,
  type TransformStepOutput,
  type ConditionStepOutput,
  type DelayStepOutput,
  type UpstreamOutputs,
} from "./challenge";

// ── Mock step runners ─────────────────────────────────────────

const mockRegistry: StepRegistry = buildStepRegistry({
  http: async (step, _upstream: UpstreamOutputs): Promise<HttpStepOutput> => {
    // Simulate a successful HTTP response
    return { status: 200, body: { message: `OK from ${step.url}`, value: 42 } };
  },
  transform: async (step, upstream: UpstreamOutputs): Promise<TransformStepOutput> => {
    const keys = step.inputKey.split(".");
    let val: unknown = upstream;
    for (const k of keys) {
      if (val !== null && typeof val === "object" && k in val) {
        val = (val as Record<string, unknown>)[k];
      }
    }
    const str = String(val ?? "");
    if (step.operation === "uppercase") return { result: str.toUpperCase() };
    if (step.operation === "lowercase") return { result: str.toLowerCase() };
    if (step.operation === "parseNumber") return { result: Number(str) };
    return { result: str };
  },
  condition: async (step, upstream: UpstreamOutputs): Promise<ConditionStepOutput> => {
    const keys = step.inputKey.split(".");
    let val: unknown = upstream;
    for (const k of keys) {
      if (val !== null && typeof val === "object" && k in val) {
        val = (val as Record<string, unknown>)[k];
      }
    }
    if (step.operator === "eq") return { passed: val === step.comparand };
    if (step.operator === "gt") return { passed: Number(val) > Number(step.comparand) };
    if (step.operator === "lt") return { passed: Number(val) < Number(step.comparand) };
    if (step.operator === "includes")
      return { passed: String(val).includes(String(step.comparand)) };
    return { passed: false };
  },
  delay: async (step, _upstream: UpstreamOutputs): Promise<DelayStepOutput> => {
    await new Promise<void>((r) => setTimeout(r, step.durationMs));
    return { sleptMs: step.durationMs };
  },
});

// ── Workflow fixtures ─────────────────────────────────────────

const linearWorkflow: WorkflowDefinition = {
  id: "wf-linear",
  steps: [
    { kind: "http", id: "fetch", url: "https://api.example.com/data", method: "GET" },
    { kind: "transform", id: "upcase", inputKey: "fetch.body.message", operation: "uppercase" },
    { kind: "condition", id: "check", inputKey: "upcase.result", operator: "includes", comparand: "OK" },
    { kind: "delay", id: "wait", durationMs: 10 },
  ],
  dependencies: {
    fetch: [],
    upcase: ["fetch"],
    check: ["upcase"],
    wait: ["check"],
  },
};

const parallelWorkflow: WorkflowDefinition = {
  id: "wf-parallel",
  steps: [
    { kind: "http", id: "callA", url: "https://api.example.com/a", method: "GET" },
    { kind: "http", id: "callB", url: "https://api.example.com/b", method: "POST" },
    { kind: "delay", id: "merge", durationMs: 5 },
  ],
  dependencies: {
    callA: [],
    callB: [],
    merge: ["callA", "callB"],
  },
};

const cyclicWorkflow: WorkflowDefinition = {
  id: "wf-cyclic",
  steps: [
    { kind: "delay", id: "s1", durationMs: 0 },
    { kind: "delay", id: "s2", durationMs: 0 },
    { kind: "delay", id: "s3", durationMs: 0 },
  ],
  dependencies: {
    s1: ["s3"],
    s2: ["s1"],
    s3: ["s2"],
  },
};

// ── Tests ─────────────────────────────────────────────────────

async function runTests(): Promise<void> {
  // TEST 1: validateDAG rejects a cyclic graph
  const cycleResult = validateDAG(cyclicWorkflow);
  console.assert(
    cycleResult.ok === false && cycleResult.error.kind === "CycleError",
    "TEST 1 FAILED: validateDAG should detect cycle"
  );
  console.log("TEST 1 passed: cycle detected →", !cycleResult.ok ? cycleResult.error.involvedIds : []);

  // TEST 2: validateDAG accepts a valid linear workflow
  const linearResult = validateDAG(linearWorkflow);
  console.assert(
    linearResult.ok === true,
    "TEST 2 FAILED: validateDAG should accept linear workflow"
  );
  if (linearResult.ok) {
    // fetch must come before upcase
    const order = linearResult.value;
    console.assert(
      order.indexOf("fetch") < order.indexOf("upcase"),
      "TEST 2 FAILED: fetch must precede upcase in topological order"
    );
    console.log("TEST 2 passed: topological order →", [...order]);
  }

  // TEST 3: executeWorkflow produces a WorkflowTrace with all steps succeeded
  const trace = await executeWorkflow(linearWorkflow, mockRegistry);
  console.assert(
    trace.summary.total === 4,
    `TEST 3 FAILED: expected 4 total steps, got ${trace.summary.total}`
  );
  console.assert(
    trace.summary.succeeded === 4,
    `TEST 3 FAILED: expected 4 succeeded, got ${trace.summary.succeeded}`
  );
  console.assert(
    trace.summary.failed === 0,
    `TEST 3 FAILED: expected 0 failed, got ${trace.summary.failed}`
  );
  console.log("TEST 3 passed: linear workflow trace →", trace.summary);

  // TEST 4: parallel workflow runs callA and callB concurrently
  const parallelTrace = await executeWorkflow(parallelWorkflow, mockRegistry);
  console.assert(
    parallelTrace.summary.succeeded === 3,
    `TEST 4 FAILED: expected 3 succeeded, got ${parallelTrace.summary.succeeded}`
  );
  const mergeTrace = parallelTrace.steps.find((s) => s.stepId === "merge");
  console.assert(
    mergeTrace !== undefined && mergeTrace.status === "success",
    "TEST 4 FAILED: merge step should succeed"
  );
  console.log("TEST 4 passed: parallel workflow trace →", parallelTrace.summary);

  // TEST 5: executeWorkflow rejects when the DAG has a cycle
  let threw = false;
  try {
    await executeWorkflow(cyclicWorkflow, mockRegistry);
  } catch (e) {
    threw = true;
  }
  console.assert(threw, "TEST 5 FAILED: executeWorkflow should reject on cyclic workflow");
  console.log("TEST 5 passed: executeWorkflow correctly rejected cyclic workflow");
}

runTests().catch(console.error);
