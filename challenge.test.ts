// ============================================================
// challenge.test.ts
// Run: npx ts-node --compiler-options '{"strict":true}' challenge.test.ts
// ============================================================
import {
  makeEventId, makeTenantId, makeTimestamp, makeRetryCount,
  ok, err,
  createPipeline,
  loggingMiddleware, tenantFilterMiddleware, timingMiddleware,
  type DomainEvent, type PipelineError, type HandlerMap,
  type MiddlewareFn, type Result,
} from "./challenge";

// ── helpers ────────────────────────────────────────────────────────
function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`FAIL: ${message}`);
  console.log(`PASS: ${message}`);
}

async function assertAsync(condition: () => Promise<boolean>, message: string): Promise<void> {
  if (!(await condition())) throw new Error(`FAIL: ${message}`);
  console.log(`PASS: ${message}`);
}

// ── mock events ────────────────────────────────────────────────────
const tenantA = makeTenantId("tenant-a");
const tenantB = makeTenantId("tenant-b");

const signupEvent: DomainEvent = {
  kind:       "UserSignedUp",
  id:         makeEventId("evt-001"),
  tenantId:   tenantA,
  occurredAt: makeTimestamp(1700000000000),
  payload:    { userId: "u1", email: "alice@example.com", plan: "pro" },
};

const orderEvent: DomainEvent = {
  kind:       "OrderPlaced",
  id:         makeEventId("evt-002"),
  tenantId:   tenantA,
  occurredAt: makeTimestamp(1700000001000),
  payload:    { orderId: "ord-1", userId: "u1", amountCents: 4999, currency: "USD" },
};

const featureEvent: DomainEvent = {
  kind:       "FeatureToggled",
  id:         makeEventId("evt-003"),
  tenantId:   tenantB,
  occurredAt: makeTimestamp(1700000002000),
  payload:    { featureKey: "dark-mode", enabled: true, rolledOutTo: ["u1", "u2"] },
};

const paymentFailedEvent: DomainEvent = {
  kind:       "PaymentFailed",
  id:         makeEventId("evt-004"),
  tenantId:   tenantA,
  occurredAt: makeTimestamp(1700000003000),
  payload:    { orderId: "ord-1", reason: "card_expired", amountCents: 4999 },
};

// ── mock handler map ───────────────────────────────────────────────
// Each handler simply resolves ok() so we can test routing/DLQ separately.
const successHandlers: HandlerMap = {
  UserSignedUp:    async (_e) => ok(undefined),
  OrderPlaced:     async (_e) => ok(undefined),
  FeatureToggled:  async (_e) => ok(undefined),
  PaymentFailed:   async (_e) => ok(undefined),
};

// A handler map where PaymentFailed always fails
const failingHandlers: HandlerMap = {
  UserSignedUp:    async (_e) => ok(undefined),
  OrderPlaced:     async (_e) => ok(undefined),
  FeatureToggled:  async (_e) => ok(undefined),
  PaymentFailed:   async (_e) =>
    err<PipelineError>({ kind: "handler_failed", message: "payment processor down", eventId: paymentFailedEvent.id }),
};

// ── TEST 1: brand validation ────────────────────────────────────────
(function testBrands() {
  let threw = false;
  try { makeEventId(""); } catch { threw = true; }
  assert(threw, "makeEventId('') should throw TypeError");

  let threw2 = false;
  try { makeTimestamp(-1); } catch { threw2 = true; }
  assert(threw2, "makeTimestamp(-1) should throw TypeError");

  let threw3 = false;
  try { makeRetryCount(1.5); } catch { threw3 = true; }
  assert(threw3, "makeRetryCount(1.5) should throw TypeError");
})();

// ── TEST 2: successful pipeline run ────────────────────────────────
(async function testSuccessfulRun() {
  const pipeline = createPipeline({
    maxAttempts:  makeRetryCount(1),
    retryDelayMs: 0,
    middleware:   [loggingMiddleware],
    handlers:     successHandlers,
  });

  const result = await pipeline.process(signupEvent);
  assert(result.ok === true, "process(signupEvent) should return Ok");
  assert(pipeline.getDeadLetterQueue().length === 0, "DLQ should be empty after success");
})();

// ── TEST 3: tenant filter blocks disallowed tenants ─────────────────
(async function testTenantFilter() {
  const pipeline = createPipeline({
    maxAttempts:  makeRetryCount(1),
    retryDelayMs: 0,
    middleware:   [tenantFilterMiddleware(new Set([tenantA]))],
    handlers:     successHandlers,
  });

  const allowed = await pipeline.process(orderEvent);       // tenantA — allowed
  assert(allowed.ok === true, "orderEvent (tenantA) should pass tenant filter");

  const blocked = await pipeline.process(featureEvent);     // tenantB — blocked
  assert(blocked.ok === false, "featureEvent (tenantB) should be blocked by tenant filter");
  if (!blocked.ok) {
    assert(blocked.error.kind === "validation_failed", "blocked error kind should be validation_failed");
    assert(
      blocked.error.message.includes("tenant-b"),
      "blocked error message should contain the tenant id"
    );
  }
})();

// ── TEST 4: retry + dead-letter queue ──────────────────────────────
(async function testRetryAndDLQ() {
  const pipeline = createPipeline({
    maxAttempts:  makeRetryCount(3),
    retryDelayMs: 10,            // short delay for tests
    middleware:   [],
    handlers:     failingHandlers,
  });

  const result = await pipeline.process(paymentFailedEvent);
  assert(result.ok === false, "PaymentFailed event should ultimately fail");

  const dlq = pipeline.getDeadLetterQueue();
  assert(dlq.length === 1, "DLQ should contain exactly 1 entry after 3 failed attempts");
  assert(dlq[0].event.id === paymentFailedEvent.id, "DLQ entry should reference correct event");
  assert(dlq[0].attempts === 3, "DLQ entry should record 3 attempts");
  assert(dlq[0].finalError.kind === "handler_failed", "DLQ finalError kind should be handler_failed");
})();

// ── TEST 5: drainDeadLetterQueue ───────────────────────────────────
(async function testDrainDLQ() {
  const pipeline = createPipeline({
    maxAttempts:  makeRetryCount(1),
    retryDelayMs: 0,
    middleware:   [],
    handlers:     failingHandlers,
  });

  await pipeline.process(paymentFailedEvent);
  assert(pipeline.getDeadLetterQueue().length === 1, "DLQ should have 1 entry before drain");

  const drained = pipeline.drainDeadLetterQueue();
  assert(drained.length === 1, "drain should return 1 entry");
  assert(pipeline.getDeadLetterQueue().length === 0, "DLQ should be empty after drain");
})();

// ── TEST 6: middleware chain ordering & event threading ─────────────
(async function testMiddlewareOrdering() {
  const order: string[] = [];

  const mw1: MiddlewareFn = async (event, next) => {
    order.push("mw1-before");
    const r = await next(event);
    order.push("mw1-after");
    return r;
  };
  const mw2: MiddlewareFn = async (event, next) => {
    order.push("mw2-before");
    const r = await next(event);
    order.push("mw2-after");
    return r;
  };

  const pipeline = createPipeline({
    maxAttempts:  makeRetryCount(1),
    retryDelayMs: 0,
    middleware:   [mw1, mw2],
    handlers:     successHandlers,
  });

  await pipeline.process(signupEvent);

  assert(
    JSON.stringify(order) === JSON.stringify(["mw1-before", "mw2-before", "mw2-after", "mw1-after"]),
    "middleware should execute in onion/stack order"
  );
})();

// ── TEST 7: timingMiddleware is a valid pass-through ─────────────────
(async function testTimingMiddleware() {
  const pipeline = createPipeline({
    maxAttempts:  makeRetryCount(1),
    retryDelayMs: 0,
    middleware:   [timingMiddleware],
    handlers:     successHandlers,
  });
  const result = await pipeline.process(orderEvent);
  assert(result.ok === true, "timingMiddleware should not interfere with successful processing");
})();

console.log("\nAll tests completed.");
