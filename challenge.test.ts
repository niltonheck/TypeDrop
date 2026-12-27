// challenge.test.ts
import {
  createRateLimiter,
  toTokenCount,
  toWindowMs,
  RateLimiterError,
  type ApiClient,
  type RequestOutcome,
  type RateLimiterReport,
} from "./challenge";

// ── Helpers ──────────────────────────────────────────────────────────────────

function assert(condition: boolean, message: string): void {
  console.assert(condition, `FAIL: ${message}`);
  if (condition) console.log(`  ✓  ${message}`);
}

// ── Mock Clients ─────────────────────────────────────────────────────────────

const bucketClient: ApiClient = {
  id: "client-bucket",
  name: "Token Bucket Client",
  policy: {
    kind: "token-bucket",
    capacity: toTokenCount(3),
    refillRate: toTokenCount(1),
    refillIntervalMs: toWindowMs(1000), // 1 token per second
  },
};

const windowClient: ApiClient = {
  id: "client-window",
  name: "Sliding Window Client",
  policy: {
    kind: "sliding-window",
    limit: toTokenCount(3),
    windowMs: toWindowMs(5000), // 3 requests per 5 seconds
  },
};

// ── Test Suite ────────────────────────────────────────────────────────────────

console.log("\n=== Test 1: Token-bucket — allows up to capacity, then throttles ===");
{
  const limiter = createRateLimiter();
  limiter.registerClient(bucketClient);

  const t0 = 1_000_000;
  const r1 = limiter.handleRequest("client-bucket", t0);
  const r2 = limiter.handleRequest("client-bucket", t0);
  const r3 = limiter.handleRequest("client-bucket", t0);
  const r4 = limiter.handleRequest("client-bucket", t0); // should be throttled

  assert(r1.status === "allowed",   "1st request allowed (bucket has 3 tokens)");
  assert(r2.status === "allowed",   "2nd request allowed");
  assert(r3.status === "allowed",   "3rd request allowed");
  assert(r4.status === "throttled", "4th request throttled (bucket empty)");
  if (r4.status === "throttled") {
    assert(r4.reason === "bucket-empty", "Throttle reason is 'bucket-empty'");
  }
  if (r3.status === "allowed") {
    assert(r3.tokensRemaining === 0, "tokensRemaining is 0 after 3rd request");
  }
}

console.log("\n=== Test 2: Token-bucket — tokens refill over time ===");
{
  const limiter = createRateLimiter();
  limiter.registerClient(bucketClient);

  const t0 = 2_000_000;
  // Drain the bucket
  limiter.handleRequest("client-bucket", t0);
  limiter.handleRequest("client-bucket", t0);
  limiter.handleRequest("client-bucket", t0);
  const throttled = limiter.handleRequest("client-bucket", t0);
  assert(throttled.status === "throttled", "Bucket drained at t0");

  // Advance 2 seconds → should refill 2 tokens
  const t2 = t0 + 2_000;
  const r5 = limiter.handleRequest("client-bucket", t2);
  const r6 = limiter.handleRequest("client-bucket", t2);
  const r7 = limiter.handleRequest("client-bucket", t2); // 3rd token not refilled yet
  assert(r5.status === "allowed",   "Refilled token 1 consumed (t+2s)");
  assert(r6.status === "allowed",   "Refilled token 2 consumed (t+2s)");
  assert(r7.status === "throttled", "No 3rd token yet — throttled");
}

console.log("\n=== Test 3: Sliding-window — allows up to limit, prunes old timestamps ===");
{
  const limiter = createRateLimiter();
  limiter.registerClient(windowClient);

  const t0 = 3_000_000;
  const w1 = limiter.handleRequest("client-window", t0);
  const w2 = limiter.handleRequest("client-window", t0 + 1_000);
  const w3 = limiter.handleRequest("client-window", t0 + 2_000);
  const w4 = limiter.handleRequest("client-window", t0 + 2_500); // still within 5s window

  assert(w1.status === "allowed",   "1st sliding-window request allowed");
  assert(w2.status === "allowed",   "2nd sliding-window request allowed");
  assert(w3.status === "allowed",   "3rd sliding-window request allowed");
  assert(w4.status === "throttled", "4th request throttled (window exceeded)");
  if (w4.status === "throttled") {
    assert(w4.reason === "window-exceeded", "Throttle reason is 'window-exceeded'");
  }

  // Advance past the first timestamp (t0 + 5001 > t0 + 5000 prune boundary)
  const t5 = t0 + 5_001;
  const w5 = limiter.handleRequest("client-window", t5);
  assert(w5.status === "allowed", "After window slides past t0, new request allowed");
}

console.log("\n=== Test 4: generateReport aggregates correctly ===");
{
  const limiter = createRateLimiter();
  limiter.registerClient(bucketClient);
  limiter.registerClient(windowClient);

  const t0 = 4_000_000;
  // bucket: 3 allowed + 1 throttled
  limiter.handleRequest("client-bucket", t0);
  limiter.handleRequest("client-bucket", t0);
  limiter.handleRequest("client-bucket", t0);
  limiter.handleRequest("client-bucket", t0);
  // window: 3 allowed + 1 throttled
  limiter.handleRequest("client-window", t0);
  limiter.handleRequest("client-window", t0 + 500);
  limiter.handleRequest("client-window", t0 + 1_000);
  limiter.handleRequest("client-window", t0 + 1_500);

  const report: RateLimiterReport = limiter.generateReport(t0 + 2_000);

  assert(report.totalRequests  === 8, "Total requests = 8");
  assert(report.totalAllowed   === 6, "Total allowed = 6");
  assert(report.totalThrottled === 2, "Total throttled = 2");

  const bucketSummary = report.clientSummaries.find(s => s.clientId === "client-bucket");
  const windowSummary = report.clientSummaries.find(s => s.clientId === "client-window");

  assert(bucketSummary !== undefined, "Bucket client summary present");
  assert(windowSummary !== undefined, "Window client summary present");

  if (bucketSummary) {
    assert(bucketSummary.policyKind   === "token-bucket", "Bucket summary has correct policyKind");
    assert(bucketSummary.allowed      === 3,              "Bucket: 3 allowed");
    assert(bucketSummary.throttled    === 1,              "Bucket: 1 throttled");
    assert(bucketSummary.throttleRate === 0.25,           "Bucket: throttleRate = 0.25");
    assert(bucketSummary.violations.length === 1,         "Bucket: 1 violation recorded");
    if (bucketSummary.violations[0]) {
      assert(bucketSummary.violations[0].reason === "bucket-empty", "Violation reason is 'bucket-empty'");
    }
  }

  if (windowSummary) {
    assert(windowSummary.policyKind   === "sliding-window", "Window summary has correct policyKind");
    assert(windowSummary.throttled    === 1,                "Window: 1 throttled");
    assert(windowSummary.violations.length === 1,           "Window: 1 violation recorded");
  }
}

console.log("\n=== Test 5: Error handling ===");
{
  const limiter = createRateLimiter();
  limiter.registerClient(bucketClient);

  // Double registration
  let doubleRegisterError: unknown;
  try { limiter.registerClient(bucketClient); }
  catch (e) { doubleRegisterError = e; }
  assert(
    doubleRegisterError instanceof RateLimiterError &&
    doubleRegisterError.code === "CLIENT_ALREADY_REGISTERED",
    "Throws RateLimiterError(CLIENT_ALREADY_REGISTERED) on duplicate registration"
  );

  // Unknown client
  let notFoundError: unknown;
  try { limiter.handleRequest("ghost-client", Date.now()); }
  catch (e) { notFoundError = e; }
  assert(
    notFoundError instanceof RateLimiterError &&
    notFoundError.code === "CLIENT_NOT_FOUND",
    "Throws RateLimiterError(CLIENT_NOT_FOUND) for unregistered clientId"
  );
}

console.log("\nAll tests complete.");
