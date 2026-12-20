import {
  epochMs,
  ttlMs,
  makeCacheKey,
  TypedCache,
  LookupResult,
  CacheReport,
} from "./challenge";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const T0 = epochMs(1_000_000); // base time
const T1 = epochMs(1_000_000 + 5_000);  // +5 s  (within a 10 s TTL)
const T2 = epochMs(1_000_000 + 15_000); // +15 s (past a 10 s TTL)
const TEN_S = ttlMs(10_000);

interface UserPayload {
  id: number;
  name: string;
}

// ─── Test 1: makeCacheKey rejects empty parts ─────────────────────────────────
let threw = false;
try {
  makeCacheKey("", "42");
} catch (e) {
  threw = e instanceof TypeError;
}
console.assert(threw, "Test 1 FAILED: makeCacheKey('', '42') should throw TypeError");

// ─── Test 2: Fresh hit ────────────────────────────────────────────────────────
const cache = new TypedCache<UserPayload>(TEN_S);
const userKey = makeCacheKey("user", "42");

cache.store(userKey, { id: 42, name: "Alice" }, { now: T0 });

const hitResult = cache.lookup(userKey, { now: T1 });
console.assert(
  hitResult.status === "hit",
  `Test 2 FAILED: expected "hit", got "${hitResult.status}"`
);
if (hitResult.status === "hit") {
  console.assert(
    hitResult.entry.value.name === "Alice",
    `Test 2b FAILED: expected "Alice", got "${hitResult.entry.value.name}"`
  );
}

// ─── Test 3: Stale result + fire-and-forget revalidation ─────────────────────
let revalidateCalled = false;
const staleResult = cache.lookup(userKey, {
  now: T2,
  revalidate: async (stale) => {
    revalidateCalled = true;
    // simulate re-storing with a fresh TTL
    cache.store(stale.key, { id: 42, name: "Alice-refreshed" }, { now: T2, ttl: TEN_S });
  },
});

console.assert(
  staleResult.status === "stale",
  `Test 3 FAILED: expected "stale", got "${staleResult.status}"`
);

// Give the microtask queue a tick to run the async revalidate callback
await Promise.resolve();
console.assert(
  revalidateCalled,
  "Test 3b FAILED: revalidate callback was never called"
);

// ─── Test 4: Miss + purgeExpired ──────────────────────────────────────────────
const missKey = makeCacheKey("product", "xyz");
const missResult = cache.lookup(missKey, { now: T1 });
console.assert(
  missResult.status === "miss",
  `Test 4 FAILED: expected "miss", got "${missResult.status}"`
);

// Store a short-lived entry and purge it
const shortKey = makeCacheKey("session", "s1");
cache.store(shortKey, { id: 0, name: "tmp" }, { now: T0, ttl: ttlMs(1_000) });
const purged = cache.purgeExpired(T1); // T1 = T0 + 5000, well past the 1 s TTL
console.assert(purged >= 1, `Test 4b FAILED: expected at least 1 purged, got ${purged}`);

// ─── Test 5: getReport accuracy ───────────────────────────────────────────────
// At this point: 1 hit (Test 2), 1 stale (Test 3), 1 miss (Test 4)
const report: CacheReport = cache.getReport();
console.assert(report.hits === 1, `Test 5 FAILED: hits expected 1, got ${report.hits}`);
console.assert(report.misses === 1, `Test 5b FAILED: misses expected 1, got ${report.misses}`);
console.assert(report.staleServed === 1, `Test 5c FAILED: staleServed expected 1, got ${report.staleServed}`);

const expectedHitRate = parseFloat((1 / 3).toFixed(4));
console.assert(
  Math.abs(report.hitRate - expectedHitRate) < 0.0001,
  `Test 5d FAILED: hitRate expected ~${expectedHitRate}, got ${report.hitRate}`
);

// userKey was accessed twice (hit + stale), so it should appear in topKeys
console.assert(
  report.topKeys.includes(userKey),
  `Test 5e FAILED: topKeys should include "${userKey}"`
);
console.assert(
  report.topKeys.length <= 3,
  `Test 5f FAILED: topKeys should have at most 3 entries, got ${report.topKeys.length}`
);

console.log("All tests passed ✅");
