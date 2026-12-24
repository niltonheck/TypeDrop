// challenge.test.ts
import {
  JobScheduler,
  makeJobId,
  makeAttemptCount,
  type QueuedJob,
  type Job,
  type RetryPolicy,
} from "./challenge";

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeEmailJob(id: string): QueuedJob<Extract<Job, { kind: "email" }>> {
  const policy: RetryPolicy = { maxAttempts: makeAttemptCount(3), backoffMs: 100 };
  return {
    job: {
      kind: "email",
      id: makeJobId(id),
      payload: { to: "user@example.com", subject: "Hello", bodyHtml: "<p>Hi</p>" },
    },
    priority: "normal",
    attempts: makeAttemptCount(1),
    retryPolicy: policy,
  };
}

function makeExportJob(id: string, priority: "critical" | "high" | "normal" | "low"): QueuedJob<Extract<Job, { kind: "dataExport" }>> {
  const policy: RetryPolicy = { maxAttempts: makeAttemptCount(2), backoffMs: 500 };
  return {
    job: {
      kind: "dataExport",
      id: makeJobId(id),
      payload: { userId: "u-42", format: "json" },
    },
    priority,
    attempts: makeAttemptCount(1),
    retryPolicy: policy,
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

const scheduler = new JobScheduler();

// Test 1: dequeue on empty queue returns undefined
console.assert(
  scheduler.dequeue() === undefined,
  "FAIL Test 1: dequeue on empty queue should return undefined"
);
console.log("Test 1 passed: dequeue returns undefined on empty queue");

// Test 2: higher-priority job is dequeued first regardless of insertion order
const normalEmail = makeEmailJob("job-1");
const criticalExport = makeExportJob("job-2", "critical");
const highExport = makeExportJob("job-3", "high");

scheduler.enqueue(normalEmail);
scheduler.enqueue(criticalExport);
scheduler.enqueue(highExport);

const first = scheduler.dequeue();
console.assert(
  first?.job.id === "job-2",
  `FAIL Test 2: expected job-2 (critical) first, got ${first?.job.id}`
);
console.log("Test 2 passed: critical job dequeued before normal/high");

const second = scheduler.dequeue();
console.assert(
  second?.job.id === "job-3",
  `FAIL Test 2b: expected job-3 (high) second, got ${second?.job.id}`
);
console.log("Test 2b passed: high job dequeued before normal");

// Test 3: successful outcome → report shows 1 completed, 0 exhausted
if (first) {
  scheduler.recordOutcome(first, { status: "success" });
}
const reportAfterSuccess = scheduler.getReport();
console.assert(
  reportAfterSuccess.totalCompleted === 1 && reportAfterSuccess.totalExhausted === 0,
  `FAIL Test 3: expected 1 completed / 0 exhausted, got ${reportAfterSuccess.totalCompleted} / ${reportAfterSuccess.totalExhausted}`
);
console.log("Test 3 passed: success outcome recorded correctly");

// Test 4: failure within retry limit → job re-enqueued, report unchanged
if (second) {
  scheduler.recordOutcome(second, { status: "failure", reason: "timeout" });
}
const reportAfterRetry = scheduler.getReport();
console.assert(
  reportAfterRetry.totalCompleted === 1 && reportAfterRetry.totalExhausted === 0,
  `FAIL Test 4: report should not change after retryable failure, got ${reportAfterRetry.totalCompleted} / ${reportAfterRetry.totalExhausted}`
);
// The re-queued job should be dequeueable with attempts === 2
const retried = scheduler.dequeue();
console.assert(
  retried?.job.id === "job-3" && retried.attempts === 2,
  `FAIL Test 4b: expected job-3 with attempts=2, got id=${retried?.job.id} attempts=${retried?.attempts}`
);
console.log("Test 4 passed: failed job re-enqueued with incremented attempt count");

// Test 5: failure at maxAttempts → exhausted, report reflects it
if (retried) {
  // maxAttempts for export is 2; this is attempt 2 → should exhaust
  scheduler.recordOutcome(retried, { status: "failure", reason: "disk full" });
}
const finalReport = scheduler.getReport();
console.assert(
  finalReport.totalExhausted === 1,
  `FAIL Test 5: expected 1 exhausted, got ${finalReport.totalExhausted}`
);
console.assert(
  finalReport.records.length === 2,
  `FAIL Test 5b: expected 2 records total, got ${finalReport.records.length}`
);
console.log("Test 5 passed: exhausted job captured in run report");

console.log("\n✅ All tests passed!");
