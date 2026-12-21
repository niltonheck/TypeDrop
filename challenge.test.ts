// challenge.test.ts
import {
  tokens,
  windowMs,
  tenantId,
  createRateLimiter,
  type QuotaPolicy,
  type EnforcementDecision,
} from "./challenge";

// ── helpers ──────────────────────────────────────────────────────────────────

function assert(condition: boolean, message: string): void {
  console.assert(condition, `FAIL: ${message}`);
  if (!condition) console.error(`  ✗ ${message}`);
  else console.log(`  ✓ ${message}`);
}

// ── mock data ─────────────────────────────────────────────────────────────────

const TB_POLICY: QuotaPolicy = {
  kind: "token-bucket",
  refillRate: tokens(1),   // 1 token per ms
  capacity: tokens(5),
  windowMs: windowMs(5000),
};

const SW_POLICY: QuotaPolicy = {
  kind: "sliding-window",
  maxRequests: 4,
  windowMs: windowMs(1000),
};

const tA = tenantId("tenant-A");
const tB = tenantId("tenant-B");
const tC = tenantId("tenant-C");

// ── Test Suite 1: Token-Bucket basics ────────────────────────────────────────
console.log("\n── Token-Bucket Tests ──");
{
  const limiter = createRateLimiter(TB_POLICY);
  let now = 0;

  // First 5 calls should be allowed (bucket starts full at capacity=5)
  const results: EnforcementDecision[] = [];
  for (let i = 0; i < 5; i++) {
    results.push(limiter.check(tA, now)); // no time passes
  }

  assert(
    results.every((r) => r.kind === "allowed"),
    "All 5 initial requests allowed when bucket is full"
  );

  // 6th call with no elapsed time → throttled
  const throttled = limiter.check(tA, now);
  assert(throttled.kind === "throttled", "6th call throttled when bucket empty");

  // After 2 ms, 2 tokens refilled → allowed
  now += 2;
  const refilled = limiter.check(tA, now);
  assert(refilled.kind === "allowed", "Request allowed after refill period");

  // Report check
  const rep = limiter.report(tA);
  assert(rep.totalRequests === 7, "Total requests counted correctly (7)");
  assert(rep.throttledRequests === 1, "Throttled requests counted correctly (1)");
  assert(rep.policySnapshot.kind === "token-bucket", "Policy snapshot reflects token-bucket");
}

// ── Test Suite 2: Sliding-Window basics ──────────────────────────────────────
console.log("\n── Sliding-Window Tests ──");
{
  const limiter = createRateLimiter(SW_POLICY);
  let now = 0;

  // 4 requests at t=0 → all allowed (count equals maxRequests)
  for (let i = 0; i < 4; i++) limiter.check(tB, now);

  // 5th request (count = 5, which is maxRequests+1 = 25% over) → throttled
  const throttled = limiter.check(tB, now);
  assert(throttled.kind === "throttled", "5th request throttled (25% over limit)");

  // 7th request (count = 7, which is maxRequests+3 = 75% over) → rejected
  limiter.check(tB, now); // 6th
  const rejected = limiter.check(tB, now); // 7th
  assert(rejected.kind === "rejected", "7th request rejected (75% over limit)");
  assert(
    rejected.kind === "rejected" && rejected.violationCount === 3,
    "Rejected violationCount equals excess over maxRequests (3)"
  );

  // After window expires, counter resets → allowed again
  now += 1001;
  const fresh = limiter.check(tB, now);
  assert(fresh.kind === "allowed", "Request allowed after sliding window expires");
}

// ── Test Suite 3: Gateway Summary ────────────────────────────────────────────
console.log("\n── Gateway Summary Tests ──");
{
  const limiter = createRateLimiter(SW_POLICY);
  const now = 0;

  // tA: 2 allowed
  limiter.check(tA, now);
  limiter.check(tA, now);

  // tB: 4 allowed + 3 throttled/rejected (heavy violator)
  for (let i = 0; i < 4; i++) limiter.check(tB, now);
  limiter.check(tB, now); // throttled
  limiter.check(tB, now); // throttled
  limiter.check(tB, now); // rejected

  // tC: 4 allowed + 1 throttled (light violator)
  for (let i = 0; i < 4; i++) limiter.check(tC, now);
  limiter.check(tC, now); // throttled

  const summary = limiter.summary();

  assert(
    summary.topViolationTenants[0] === tB,
    "Top violator is tenant-B (3 violations)"
  );
  assert(
    summary.topViolationTenants[1] === tC,
    "Second violator is tenant-C (1 violation)"
  );
  assert(
    summary.overallAllowRate > 0 && summary.overallAllowRate <= 1,
    "overallAllowRate is between 0 and 1"
  );

  const totalAllowed = summary.perTenant[tA].allowedRequests
    + summary.perTenant[tB].allowedRequests
    + summary.perTenant[tC].allowedRequests;
  assert(totalAllowed === 10, "Total allowed across all tenants is 10");
}

console.log("\nDone.");
