// ============================================================
// Typed Event Pipeline: Filtering, Transformation & Delivery Report
// ============================================================
// REQUIREMENTS
// 1. Define the core event types using a discriminated union on `kind`.
// 2. Implement `createPipeline` — builds a pipeline from an ordered list of
//    middleware transforms and returns a `process` function.
// 3. Implement `buildRouter` — wires destinations with their filter rules and
//    returns a `route` function that dispatches events to all matching destinations.
// 4. Implement `generateDeliveryReport` — aggregates delivery outcomes per
//    destination into a typed `DeliveryReport`.
// ============================================================

// ------------------------------------------------------------------
// Branded primitives
// ------------------------------------------------------------------

declare const __brand: unique symbol;
type Brand<T, B> = T & { [__brand]: B };

export type EventId     = Brand<string, "EventId">;
export type SourceId    = Brand<string, "SourceId">;
export type DestId      = Brand<string, "DestId">;

export function eventId(id: string): EventId   { return id as EventId; }
export function sourceId(id: string): SourceId { return id as SourceId; }
export function destId(id: string): DestId     { return id as DestId; }

// ------------------------------------------------------------------
// Core event discriminated union  (REQUIREMENT 1)
// ------------------------------------------------------------------

export type PageEvent = {
  kind: "page";
  id: EventId;
  source: SourceId;
  timestamp: number;
  payload: {
    url: string;
    title: string;
    referrer: string | null;
  };
};

export type TrackEvent = {
  kind: "track";
  id: EventId;
  source: SourceId;
  timestamp: number;
  payload: {
    event: string;
    properties: Record<string, string | number | boolean>;
  };
};

export type IdentifyEvent = {
  kind: "identify";
  id: EventId;
  source: SourceId;
  timestamp: number;
  payload: {
    userId: string;
    traits: Record<string, string | number | boolean>;
  };
};

/** The full discriminated union of all supported event kinds. */
export type PipelineEvent = PageEvent | TrackEvent | IdentifyEvent;

// ------------------------------------------------------------------
// Middleware / Transform  (REQUIREMENT 2)
// ------------------------------------------------------------------

/**
 * A middleware receives an event and returns either:
 *   - a (possibly mutated/enriched) PipelineEvent to continue the chain, or
 *   - `null` to DROP the event (it will not be forwarded downstream).
 */
export type Middleware = (event: PipelineEvent) => PipelineEvent | null;

export type Pipeline = {
  /**
   * Run `event` through every middleware in order.
   * Returns the transformed event, or `null` if any middleware dropped it.
   */
  process: (event: PipelineEvent) => PipelineEvent | null;
};

/**
 * TODO: Implement `createPipeline`.
 *
 * - Accept an ordered array of `Middleware` functions.
 * - Return a `Pipeline` whose `process` method threads the event through each
 *   middleware in sequence.
 * - If any middleware returns `null`, short-circuit and return `null`
 *   (do not call subsequent middleware).
 */
export function createPipeline(middlewares: readonly Middleware[]): Pipeline {
  // TODO
  throw new Error("Not implemented");
}

// ------------------------------------------------------------------
// Routing & Destinations  (REQUIREMENT 3)
// ------------------------------------------------------------------

/** The kinds of events a destination is interested in. */
export type EventKindFilter = PipelineEvent["kind"] | "*";

export type FilterRule = {
  /** Which event kinds to accept; "*" means all kinds. */
  kinds: readonly EventKindFilter[];
  /**
   * Optional predicate for finer-grained filtering.
   * Return `true` to accept the event, `false` to drop it for this destination.
   */
  predicate?: (event: PipelineEvent) => boolean;
};

export type Destination = {
  id: DestId;
  name: string;
  /** Called with every event that passes this destination's filter. */
  deliver: (event: PipelineEvent) => DeliveryOutcome;
};

/** Outcome of a single delivery attempt. */
export type DeliveryOutcome =
  | { status: "delivered" }
  | { status: "failed";   reason: string }
  | { status: "dropped";  reason: string };

export type Router = {
  /**
   * Dispatch `event` to every destination whose `FilterRule` matches.
   * Destinations whose filter does NOT match produce a "dropped" outcome
   * with reason "filtered".
   * Returns a map of DestId → DeliveryOutcome for ALL registered destinations.
   */
  route: (event: PipelineEvent) => Map<DestId, DeliveryOutcome>;
};

/**
 * TODO: Implement `buildRouter`.
 *
 * - Accept an array of `[Destination, FilterRule]` pairs.
 * - Return a `Router` whose `route` method:
 *     • For each destination, checks whether the event passes the filter rule.
 *       A filter matches when:
 *         (a) `rule.kinds` includes the event's `kind` OR includes `"*"`, AND
 *         (b) `rule.predicate` is either absent OR returns `true` for the event.
 *     • Calls `destination.deliver(event)` for matching destinations.
 *     • Records `{ status: "dropped", reason: "filtered" }` for non-matching ones.
 *     • Returns the full `Map<DestId, DeliveryOutcome>`.
 */
export function buildRouter(
  entries: ReadonlyArray<readonly [Destination, FilterRule]>
): Router {
  // TODO
  throw new Error("Not implemented");
}

// ------------------------------------------------------------------
// Delivery Report  (REQUIREMENT 4)
// ------------------------------------------------------------------

export type DestinationSummary = {
  destinationId: DestId;
  destinationName: string;
  delivered: number;
  failed: number;
  dropped: number;
  /** All unique failure reasons (from "failed" outcomes). */
  failureReasons: string[];
};

export type DeliveryReport = {
  totalEvents: number;
  /** Per-destination aggregated summary. */
  byDestination: DestinationSummary[];
  /** Number of events that were dropped by the pipeline (before routing). */
  pipelineDropped: number;
};

/**
 * TODO: Implement `generateDeliveryReport`.
 *
 * - `outcomes` is an array where each element is either:
 *     • `null`  — the event was dropped by the pipeline middleware, OR
 *     • `Map<DestId, DeliveryOutcome>` — the routing result for one event.
 * - `destinations` is the list of all registered destinations (for name lookups).
 * - Compute and return a `DeliveryReport`:
 *     • `totalEvents`      = outcomes.length
 *     • `pipelineDropped`  = number of `null` entries in outcomes
 *     • `byDestination`    = one `DestinationSummary` per destination, aggregated
 *                            across all non-null outcome maps.
 *     • `failureReasons`   = deduplicated list of reasons from "failed" outcomes
 *                            for that destination.
 */
export function generateDeliveryReport(
  outcomes: ReadonlyArray<Map<DestId, DeliveryOutcome> | null>,
  destinations: ReadonlyArray<Destination>
): DeliveryReport {
  // TODO
  throw new Error("Not implemented");
}
