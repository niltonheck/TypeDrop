// challenge.test.ts
import {
  RawEvent,
  Pipeline,
  PipelineResult,
  WindowBucket,
  WindowSummary,
  ingestEvents,
  buildEnrichmentTransformer,
  filterWindowsBySource,
  summariseWindows,
} from "./challenge";

// ── Mock Data ────────────────────────────────────────────────

const T0 = 1_000_000; // base timestamp (ms)
const WIN = 60_000;   // 60-second windows

const rawEvents: RawEvent[] = [
  // Window 1 (T0 .. T0+WIN), source "web"
  { kind: "click",  source: "web", timestampMs: T0 + 1_000, elementId: "btn-1", x: 10, y: 20 },
  { kind: "click",  source: "web", timestampMs: T0 + 2_000, elementId: "btn-2", x: 30, y: 40 },
  { kind: "metric", source: "web", timestampMs: T0 + 3_000, name: "load_time", value: 250, unit: "ms" },
  { kind: "error",  source: "web", timestampMs: T0 + 4_000, code: 500, message: "Internal error", fatal: false },

  // Window 1 (T0 .. T0+WIN), source "mobile"
  { kind: "metric", source: "mobile", timestampMs: T0 + 5_000, name: "fps", value: 60, unit: "hz" },
  { kind: "error",  source: "mobile", timestampMs: T0 + 6_000, code: 404, message: "Not found", fatal: true },

  // Window 2 (T0+WIN .. T0+2*WIN), source "web"
  { kind: "click",  source: "web", timestampMs: T0 + WIN + 1_000, elementId: "btn-3", x: 5, y: 5 },
  { kind: "metric", source: "web", timestampMs: T0 + WIN + 2_000, name: "load_time", value: 300, unit: "ms" },
];

const pipeline: Pipeline = {
  id: "test-pipeline",
  transformers: [buildEnrichmentTransformer("test-pipeline")],
  windowDurationMs: WIN,
};

// ── Test 1: empty input returns "empty" status ───────────────
const emptyResult = ingestEvents([], pipeline);
console.assert(
  emptyResult.status === "empty",
  `TEST 1 FAILED: expected status "empty", got "${emptyResult.status}"`
);
console.log("TEST 1 passed:", emptyResult.status);

// ── Test 2: non-empty input returns "ok" with correct counts ─
const result = ingestEvents(rawEvents, pipeline);
console.assert(
  result.status === "ok",
  `TEST 2 FAILED: expected status "ok", got "${result.status}"`
);
if (result.status === "ok") {
  console.assert(
    result.enriched.length === rawEvents.length,
    `TEST 2 FAILED: expected ${rawEvents.length} enriched events, got ${result.enriched.length}`
  );
  console.log("TEST 2 passed: enriched count =", result.enriched.length);
}

// ── Test 3: window bucketing — web Window 1 counts ──────────
if (result.status === "ok") {
  const webWindows = filterWindowsBySource(result.windows, "web");
  const webWin1 = webWindows.find(w => w.windowStart === Math.floor(T0 / WIN) * WIN);
  console.assert(
    webWin1 !== undefined,
    "TEST 3 FAILED: web window 1 not found"
  );
  if (webWin1) {
    console.assert(
      webWin1.counts.click === 2 && webWin1.counts.metric === 1 && webWin1.counts.error === 1,
      `TEST 3 FAILED: web win1 counts = ${JSON.stringify(webWin1.counts)}`
    );
    console.log("TEST 3 passed: web win1 counts =", webWin1.counts);
  }
}

// ── Test 4: errorRate calculation ───────────────────────────
if (result.status === "ok") {
  const mobileWindows = filterWindowsBySource(result.windows, "mobile");
  const mobileWin1 = mobileWindows[0];
  console.assert(
    mobileWin1 !== undefined,
    "TEST 4 FAILED: mobile window 1 not found"
  );
  if (mobileWin1) {
    const expectedErrorRate = 1 / 2; // 1 error out of 2 mobile events
    console.assert(
      Math.abs(mobileWin1.errorRate - expectedErrorRate) < 1e-9,
      `TEST 4 FAILED: mobile errorRate = ${mobileWin1.errorRate}, expected ${expectedErrorRate}`
    );
    console.log("TEST 4 passed: mobile errorRate =", mobileWin1.errorRate);
  }
}

// ── Test 5: summariseWindows ─────────────────────────────────
if (result.status === "ok") {
  const summary = summariseWindows(result.windows);
  // total events: web-win1=4, mobile-win1=2, web-win2=2 → 8
  console.assert(
    summary.totalEvents === 8,
    `TEST 5 FAILED: totalEvents = ${summary.totalEvents}, expected 8`
  );
  // totalMetricValue: web-win1=250, mobile-win1=60, web-win2=300 → 610
  console.assert(
    summary.totalMetricValue === 610,
    `TEST 5 FAILED: totalMetricValue = ${summary.totalMetricValue}, expected 610`
  );
  // dominantSource: "web" has 6 events vs mobile's 2
  console.assert(
    summary.dominantSource === "web",
    `TEST 5 FAILED: dominantSource = "${summary.dominantSource}", expected "web"`
  );
  console.log("TEST 5 passed:", summary);
}
