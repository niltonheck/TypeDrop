// challenge.test.ts
import {
  createPipeline,
  buildRouter,
  generateDeliveryReport,
  eventId,
  sourceId,
  destId,
  type PipelineEvent,
  type Middleware,
  type Destination,
  type FilterRule,
  type DeliveryOutcome,
  type DestId,
} from "./challenge";

// ------------------------------------------------------------------
// Mock data
// ------------------------------------------------------------------

const pageEv: PipelineEvent = {
  kind: "page",
  id: eventId("evt-1"),
  source: sourceId("src-web"),
  timestamp: 1_700_000_001,
  payload: { url: "https://example.com/home", title: "Home", referrer: null },
};

const trackEv: PipelineEvent = {
  kind: "track",
  id: eventId("evt-2"),
  source: sourceId("src-web"),
  timestamp: 1_700_000_002,
  payload: { event: "button_click", properties: { label: "signup", value: 1 } },
};

const identifyEv: PipelineEvent = {
  kind: "identify",
  id: eventId("evt-3"),
  source: sourceId("src-mobile"),
  timestamp: 1_700_000_003,
  payload: { userId: "user-99", traits: { plan: "pro", age: 28 } },
};

// ------------------------------------------------------------------
// Middleware helpers
// ------------------------------------------------------------------

/** Enriches every event with a custom property (we stash it on a side-channel). */
const enriched: Set<string> = new Set();
const enrichMiddleware: Middleware = (ev) => {
  enriched.add(ev.id);
  return ev;
};

/** Drops all "page" events. */
const dropPageMiddleware: Middleware = (ev) =>
  ev.kind === "page" ? null : ev;

// ------------------------------------------------------------------
// TEST 1 — createPipeline: passthrough
// ------------------------------------------------------------------
{
  const pipeline = createPipeline([enrichMiddleware]);
  const result = pipeline.process(trackEv);

  console.assert(result !== null, "TEST 1a FAILED: passthrough middleware should not drop event");
  console.assert(
    result?.id === trackEv.id,
    "TEST 1b FAILED: passthrough should return the same event"
  );
  console.assert(
    enriched.has(trackEv.id),
    "TEST 1c FAILED: enrichMiddleware should have been called"
  );
}

// ------------------------------------------------------------------
// TEST 2 — createPipeline: drop via middleware
// ------------------------------------------------------------------
{
  const pipeline = createPipeline([enrichMiddleware, dropPageMiddleware]);

  const dropped = pipeline.process(pageEv);
  console.assert(dropped === null, "TEST 2a FAILED: dropPageMiddleware should drop page events");

  const kept = pipeline.process(identifyEv);
  console.assert(kept !== null, "TEST 2b FAILED: identify event should NOT be dropped");
}

// ------------------------------------------------------------------
// TEST 3 — createPipeline: short-circuit (middleware after drop is not called)
// ------------------------------------------------------------------
{
  let calledAfterDrop = false;
  const sentinelMiddleware: Middleware = (ev) => {
    calledAfterDrop = true;
    return ev;
  };
  const pipeline = createPipeline([dropPageMiddleware, sentinelMiddleware]);
  pipeline.process(pageEv);
  console.assert(
    !calledAfterDrop,
    "TEST 3 FAILED: middleware after a drop should NOT be called"
  );
}

// ------------------------------------------------------------------
// Mock destinations
// ------------------------------------------------------------------

const deliveredIds: string[] = [];
const failedIds:    string[] = [];

const destAnalytics: Destination = {
  id: destId("dest-analytics"),
  name: "Analytics",
  deliver: (ev): DeliveryOutcome => {
    deliveredIds.push(ev.id);
    return { status: "delivered" };
  },
};

const destErrorDest: Destination = {
  id: destId("dest-error"),
  name: "ErrorDest",
  deliver: (ev): DeliveryOutcome => {
    failedIds.push(ev.id);
    return { status: "failed", reason: "timeout" };
  },
};

const destPageOnly: Destination = {
  id: destId("dest-page"),
  name: "PageOnly",
  deliver: (): DeliveryOutcome => ({ status: "delivered" }),
};

const entries: ReadonlyArray<readonly [Destination, FilterRule]> = [
  [destAnalytics, { kinds: ["*"] }],
  [destErrorDest, { kinds: ["track", "identify"] }],
  [destPageOnly,  { kinds: ["page"] }],
];

// ------------------------------------------------------------------
// TEST 4 — buildRouter: correct dispatch
// ------------------------------------------------------------------
{
  const router = buildRouter(entries);
  const outcomes = router.route(trackEv);

  const analyticsOutcome = outcomes.get(destId("dest-analytics") as DestId);
  const errorOutcome     = outcomes.get(destId("dest-error") as DestId);
  const pageOutcome      = outcomes.get(destId("dest-page") as DestId);

  console.assert(
    analyticsOutcome?.status === "delivered",
    "TEST 4a FAILED: analytics (*) should receive track event"
  );
  console.assert(
    errorOutcome?.status === "failed",
    "TEST 4b FAILED: error dest should receive track event (kind matches)"
  );
  console.assert(
    pageOutcome?.status === "dropped",
    "TEST 4c FAILED: page-only dest should drop a track event"
  );
}

// ------------------------------------------------------------------
// TEST 5 — generateDeliveryReport
// ------------------------------------------------------------------
{
  const router = buildRouter(entries);

  // Process 3 events; pageEv goes through dropPageMiddleware so it's null
  const rawOutcomes: Array<Map<DestId, DeliveryOutcome> | null> = [
    null,                     // pipeline dropped pageEv
    router.route(trackEv),
    router.route(identifyEv),
  ];

  const report = generateDeliveryReport(rawOutcomes, [destAnalytics, destErrorDest, destPageOnly]);

  console.assert(report.totalEvents === 3,       "TEST 5a FAILED: totalEvents should be 3");
  console.assert(report.pipelineDropped === 1,   "TEST 5b FAILED: pipelineDropped should be 1");

  const analyticsSummary = report.byDestination.find(
    (d) => d.destinationId === destId("dest-analytics")
  );
  console.assert(
    analyticsSummary?.delivered === 2,
    "TEST 5c FAILED: analytics should have 2 delivered events"
  );

  const errorSummary = report.byDestination.find(
    (d) => d.destinationId === destId("dest-error")
  );
  console.assert(
    errorSummary?.failed === 2,
    "TEST 5d FAILED: error dest should have 2 failed events"
  );
  console.assert(
    errorSummary?.failureReasons.includes("timeout"),
    "TEST 5e FAILED: error dest failureReasons should include 'timeout'"
  );

  const pageSummary = report.byDestination.find(
    (d) => d.destinationId === destId("dest-page")
  );
  console.assert(
    pageSummary?.dropped === 2,
    "TEST 5f FAILED: page-only dest should have 2 dropped (filtered) events"
  );
}

console.log("All tests complete — check for any FAILED assertions above.");
