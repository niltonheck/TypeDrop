// ============================================================
// Typed Event Pipeline: Stream Ingestion, Transformation
// & Windowed Aggregation
// ============================================================
// GOAL: Build a typed event pipeline that ingests raw events,
// runs them through a transformer chain, and aggregates them
// into fixed-duration time windows.
//
// REQUIREMENTS (implement each numbered item):
// ============================================================

// --- 1. Raw Event Discriminated Union ---
// Define a discriminated union `RawEvent` with THREE variants,
// each sharing a `source: string` and `timestampMs: number` field:
//
//   • { kind: "click";  elementId: string; x: number; y: number }
//   • { kind: "metric"; name: string;      value: number; unit: string }
//   • { kind: "error";  code: number;      message: string; fatal: boolean }
//
// All variants also carry `source` and `timestampMs`.

export type RawEvent = never; // TODO: replace with discriminated union

// --- 2. Enriched Event ---
// Map every RawEvent variant to an "enriched" counterpart by
// intersecting each variant with:
//   { processedAt: number; pipelineId: string }
//
// Use a MAPPED TYPE + CONDITIONAL TYPE (or distributive conditional)
// so that `EnrichedEvent` is automatically derived from `RawEvent`
// — do NOT write the three variants by hand.

export type EnrichedEvent = never; // TODO: derive from RawEvent

// --- 3. Transformer ---
// A `Transformer<In, Out>` is a typed middleware stage:
//   { name: string; transform: (event: In) => Out }
//
// The pipeline chains transformers sequentially, so Out of one
// stage becomes In of the next.

export type Transformer<In, Out> = never; // TODO

// --- 4. Pipeline ---
// A `Pipeline` holds:
//   • id: string
//   • transformers: a list of Transformer stages where the output
//     of each stage feeds the input of the next.
//     Represent this as Transformer<RawEvent, EnrichedEvent>[]
//     (a simplified single-stage chain is fine here).
//   • windowDurationMs: number  (size of each aggregation bucket)

export type Pipeline = never; // TODO

// --- 5. Window Bucket ---
// A `WindowBucket` represents one time-window aggregation for a
// single source:
//   • windowStart: number
//   • windowEnd:   number
//   • source:      string
//   • counts:      Record<RawEvent["kind"], number>
//                  (how many of each event kind fell in this window)
//   • errorRate:   number  (errors / total events, 0 if no events)
//   • totalMetricValue: number  (sum of all metric event values)

export type WindowBucket = never; // TODO

// --- 6. PipelineResult ---
// Returned by `runPipeline`. Use a discriminated union:
//   • { status: "ok";    enriched: EnrichedEvent[]; windows: WindowBucket[] }
//   • { status: "empty"; message: string }

export type PipelineResult = never; // TODO

// ============================================================
// REQUIREMENT 7 — ingestEvents
// ============================================================
// Signature: ingestEvents(raw: RawEvent[], pipeline: Pipeline): PipelineResult
//
// Steps:
//   a) If `raw` is empty, return { status: "empty", message: "No events ingested" }
//   b) Apply every transformer in `pipeline.transformers` to each event
//      in sequence (each transformer receives the output of the previous one).
//      Seed the chain with the RawEvent cast-free by adding the enrichment
//      fields yourself inside the first transformer, or by composing them.
//      Hint: fold over the transformers array using reduce.
//   c) Bucket the enriched events into WindowBuckets using `pipeline.windowDurationMs`.
//      The window a given event belongs to is:
//        windowStart = Math.floor(timestampMs / windowDurationMs) * windowDurationMs
//        windowEnd   = windowStart + windowDurationMs
//      Group by (source, windowStart). Each bucket must contain:
//        - counts for each kind (default 0 for absent kinds)
//        - errorRate = errorCount / totalEvents
//        - totalMetricValue = sum of `value` from metric events
//   d) Return { status: "ok", enriched, windows }

export function ingestEvents(raw: RawEvent[], pipeline: Pipeline): PipelineResult {
  // TODO
  throw new Error("Not implemented");
}

// ============================================================
// REQUIREMENT 8 — buildEnrichmentTransformer
// ============================================================
// Signature:
//   buildEnrichmentTransformer(pipelineId: string): Transformer<RawEvent, EnrichedEvent>
//
// Returns a Transformer that stamps each RawEvent with:
//   { processedAt: Date.now(), pipelineId }
// producing an EnrichedEvent.
// The `name` field of the transformer should be "enrich".

export function buildEnrichmentTransformer(pipelineId: string): Transformer<RawEvent, EnrichedEvent> {
  // TODO
  throw new Error("Not implemented");
}

// ============================================================
// REQUIREMENT 9 — filterWindowsBySource
// ============================================================
// Signature:
//   filterWindowsBySource(windows: WindowBucket[], source: string): WindowBucket[]
//
// Returns only the buckets belonging to `source`, sorted ascending
// by windowStart.

export function filterWindowsBySource(windows: WindowBucket[], source: string): WindowBucket[] {
  // TODO
  throw new Error("Not implemented");
}

// ============================================================
// REQUIREMENT 10 — summariseWindows
// ============================================================
// Signature:
//   summariseWindows(windows: WindowBucket[]): WindowSummary
//
// Compute an aggregate across ALL provided buckets:

export type WindowSummary = {
  totalEvents: number;          // sum of all counts across all buckets
  peakErrorRate: number;        // highest errorRate seen in any single bucket
  dominantSource: string;       // source with the most total events (ties: any)
  totalMetricValue: number;     // sum of totalMetricValue across all buckets
};

export function summariseWindows(windows: WindowBucket[]): WindowSummary {
  // TODO
  throw new Error("Not implemented");
}
