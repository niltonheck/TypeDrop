// challenge.test.ts
import {
  buildJobId,
  buildWaveIndex,
  resolveDependencies,
  simulateJobRun,
  runScheduler,
  summariseRetries,
  type Job,
  type JobId,
  type ForcedOutcome,
  type ExecutionReport,
} from "./challenge";

// ── Helpers ──────────────────────────────────────────────────────────────────

function assert(condition: boolean, message: string): void {
  console.assert(condition, `FAIL: ${message}`);
  if (condition) console.log(`  PASS: ${message}`);
}

// ── Mock jobs ─────────────────────────────────────────────────────────────────
//
// Dependency graph:
//   jobA ──┐
//          ▼
//   jobB → jobD → jobF
//          ▲
//   jobC ──┘
//   jobE  (independent)
//
// Expected waves:
//   Wave 0: jobA, jobC, jobE
//   Wave 1: jobB
//   Wave 2: jobD
//   Wave 3: jobF

const jA = buildJobId("jobA");
const jB = buildJobId("jobB");
const jC = buildJobId("jobC");
const jD = buildJobId("jobD");
const jE = buildJobId("jobE");
const jF = buildJobId("jobF");

const jobs: ReadonlyArray<Job<{ label: string }>> = [
  {
    id: jA,
    name: "Fetch config",
    payload: { label: "A" },
    dependsOn: [],
    retryPolicy: { kind: "none" },
    timeoutMs: 5000,
  },
  {
    id: jB,
    name: "Parse config",
    payload: { label: "B" },
    dependsOn: [jA, jC],
    retryPolicy: { kind: "fixed", attempts: 3, delayMs: 100 },
    timeoutMs: 3000,
  },
  {
    id: jC,
    name: "Load secrets",
    payload: { label: "C" },
    dependsOn: [],
    retryPolicy: { kind: "exponential", attempts: 4, baseDelayMs: 50, maxDelayMs: 1000 },
    timeoutMs: 4000,
  },
  {
    id: jD,
    name: "Build artifact",
    payload: { label: "D" },
    dependsOn: [jB],
    retryPolicy: { kind: "fixed", attempts: 2, delayMs: 200 },
    timeoutMs: 10000,
  },
  {
    id: jE,
    name: "Notify Slack",
    payload: { label: "E" },
    dependsOn: [],
    retryPolicy: { kind: "none" },
    timeoutMs: 2000,
  },
  {
    id: jF,
    name: "Deploy",
    payload: { label: "F" },
    dependsOn: [jD],
    retryPolicy: { kind: "exponential", attempts: 3, baseDelayMs: 100, maxDelayMs: 2000 },
    timeoutMs: 30000,
  },
];

// ── Test 1: resolveDependencies wave structure ────────────────────────────────
console.log("\n── Test 1: resolveDependencies ──");
{
  const waves = resolveDependencies(jobs);

  assert(waves.length === 4, `Expected 4 waves, got ${waves.length}`);

  const wave0Ids = new Set(waves[0].jobIds);
  assert(
    wave0Ids.has(jA) && wave0Ids.has(jC) && wave0Ids.has(jE) && wave0Ids.size === 3,
    "Wave 0 contains jobA, jobC, jobE"
  );

  assert(waves[1].jobIds.includes(jB), "Wave 1 contains jobB");
  assert(waves[2].jobIds.includes(jD), "Wave 2 contains jobD");
  assert(waves[3].jobIds.includes(jF), "Wave 3 contains jobF");
}

// ── Test 2: resolveDependencies cycle detection ───────────────────────────────
console.log("\n── Test 2: Cycle detection ──");
{
  const x = buildJobId("x");
  const y = buildJobId("y");
  const cyclicJobs: ReadonlyArray<Job<null>> = [
    { id: x, name: "X", payload: null, dependsOn: [y], retryPolicy: { kind: "none" }, timeoutMs: 0 },
    { id: y, name: "Y", payload: null, dependsOn: [x], retryPolicy: { kind: "none" }, timeoutMs: 0 },
  ];
  let threw = false;
  try { resolveDependencies(cyclicJobs); } catch (e) {
    threw = e instanceof TypeError && (e as TypeError).message === "Cycle detected";
  }
  assert(threw, "Throws TypeError('Cycle detected') for cyclic graph");
}

// ── Test 3: simulateJobRun outcomes ──────────────────────────────────────────
console.log("\n── Test 3: simulateJobRun ──");
{
  const job = jobs.find(j => j.id === jB)!; // fixed retry, attempts: 3

  const succeedOutcome = simulateJobRun(job, { result: "succeed", durationMs: 42 });
  assert(succeedOutcome.status === "succeeded", "succeed → status succeeded");
  assert(
    succeedOutcome.status === "succeeded" && succeedOutcome.durationMs === 42,
    "succeed → durationMs preserved"
  );

  const failOutcome = simulateJobRun(job, { result: "fail", durationMs: 100, error: "boom" });
  assert(failOutcome.status === "failed", "fail → status failed");
  assert(
    failOutcome.status === "failed" && failOutcome.attempts === 3,
    "fail with fixed(3) → attempts = 3"
  );

  const timeoutOutcome = simulateJobRun(job, { result: "timeout" });
  assert(timeoutOutcome.status === "skipped", "timeout → status skipped");
  assert(
    timeoutOutcome.status === "skipped" && timeoutOutcome.reason === "timeout",
    "timeout → reason = timeout"
  );
}

// ── Test 4: runScheduler full execution report ────────────────────────────────
console.log("\n── Test 4: runScheduler ──");
(async () => {
  // jobB fails → jobD and jobF should be skipped (dependency_failed)
  const outcomeMap = new Map<JobId, ForcedOutcome>([
    [jA, { result: "succeed", durationMs: 10 }],
    [jB, { result: "fail",    durationMs: 50, error: "parse error" }],
    [jC, { result: "succeed", durationMs: 20 }],
    [jD, { result: "succeed", durationMs: 80 }], // should be skipped
    [jE, { result: "succeed", durationMs: 15 }],
    [jF, { result: "succeed", durationMs: 200 }], // should be skipped
  ]);

  const report: ExecutionReport = await runScheduler(jobs, outcomeMap, 2);

  assert(report.totalJobs === 6,  `totalJobs = 6, got ${report.totalJobs}`);
  assert(report.totalWaves === 4, `totalWaves = 4, got ${report.totalWaves}`);
  assert(report.succeeded === 3,  `succeeded = 3 (A, C, E), got ${report.succeeded}`);
  assert(report.failed === 1,     `failed = 1 (B), got ${report.failed}`);
  assert(report.skipped === 2,    `skipped = 2 (D, F), got ${report.skipped}`);

  const bOutcome = report.outcomeByJob.get(jD);
  assert(
    bOutcome?.status === "skipped" && bOutcome.reason === "dependency_failed",
    "jobD is skipped with reason dependency_failed"
  );

  // ── Test 5: summariseRetries ────────────────────────────────────────────────
  console.log("\n── Test 5: summariseRetries ──");
  const retries = summariseRetries(report, jobs);
  // jobB failed with fixed(attempts=3) → extra attempts = 3-1 = 2
  assert(retries.none === 0,        `none extra retries = 0, got ${retries.none}`);
  assert(retries.fixed === 2,       `fixed extra retries = 2, got ${retries.fixed}`);
  assert(retries.exponential === 0, `exponential extra retries = 0, got ${retries.exponential}`);

  console.log("\nAll tests complete.");
})();
