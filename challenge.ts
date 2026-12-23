// ============================================================
// Typed Event Pipeline: Middleware Chains, Discriminated
// Routing & Dead-Letter Queues
// challenge.ts
// ============================================================
// Compile with: tsc --strict --noEmit challenge.ts
// ============================================================

// ------------------------------------------------------------------
// § 1  BRANDED PRIMITIVES
// ------------------------------------------------------------------

/** Opaque brand helper — do NOT use `as` to cast; use the maker fns below. */
declare const __brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [__brand]: B };

export type EventId    = Brand<string, "EventId">;
export type TenantId   = Brand<string, "TenantId">;
export type Timestamp  = Brand<number, "Timestamp">;
export type RetryCount = Brand<number, "RetryCount">;

/** Maker functions — implement these four one-liners. */
// TODO: implement makeEventId
export function makeEventId(raw: string): EventId {
  // REQUIREMENT 1: validate that `raw` is non-empty; throw a TypeError
  // with message "EventId must be non-empty" otherwise.
  // Then return raw as EventId (the ONLY place a cast is permitted in this file).
  throw new Error("TODO");
}

// TODO: implement makeTenantId
export function makeTenantId(raw: string): TenantId {
  // REQUIREMENT 2: validate non-empty; throw TypeError("TenantId must be non-empty").
  throw new Error("TODO");
}

// TODO: implement makeTimestamp
export function makeTimestamp(raw: number): Timestamp {
  // REQUIREMENT 3: validate raw >= 0; throw TypeError("Timestamp must be >= 0").
  throw new Error("TODO");
}

// TODO: implement makeRetryCount
export function makeRetryCount(raw: number): RetryCount {
  // REQUIREMENT 4: validate raw >= 0 && Number.isInteger(raw);
  // throw TypeError("RetryCount must be a non-negative integer").
  throw new Error("TODO");
}

// ------------------------------------------------------------------
// § 2  DISCRIMINATED EVENT UNION
// ------------------------------------------------------------------

export interface UserSignedUpEvent {
  readonly kind:     "UserSignedUp";
  readonly id:       EventId;
  readonly tenantId: TenantId;
  readonly occurredAt: Timestamp;
  readonly payload: {
    readonly userId: string;
    readonly email:  string;
    readonly plan:   "free" | "pro" | "enterprise";
  };
}

export interface OrderPlacedEvent {
  readonly kind:     "OrderPlaced";
  readonly id:       EventId;
  readonly tenantId: TenantId;
  readonly occurredAt: Timestamp;
  readonly payload: {
    readonly orderId:    string;
    readonly userId:     string;
    readonly amountCents: number;
    readonly currency:   "USD" | "EUR" | "GBP";
  };
}

export interface FeatureToggledEvent {
  readonly kind:     "FeatureToggled";
  readonly id:       EventId;
  readonly tenantId: TenantId;
  readonly occurredAt: Timestamp;
  readonly payload: {
    readonly featureKey: string;
    readonly enabled:    boolean;
    readonly rolledOutTo: ReadonlyArray<string>; // userIds
  };
}

export interface PaymentFailedEvent {
  readonly kind:     "PaymentFailed";
  readonly id:       EventId;
  readonly tenantId: TenantId;
  readonly occurredAt: Timestamp;
  readonly payload: {
    readonly orderId:    string;
    readonly reason:     "insufficient_funds" | "card_expired" | "fraud_suspected";
    readonly amountCents: number;
  };
}

/** The full discriminated union. */
export type DomainEvent =
  | UserSignedUpEvent
  | OrderPlacedEvent
  | FeatureToggledEvent
  | PaymentFailedEvent;

// ------------------------------------------------------------------
// § 3  RESULT TYPE  (no throwing across pipeline boundaries)
// ------------------------------------------------------------------

export type Ok<T>  = { readonly ok: true;  readonly value: T };
export type Err<E> = { readonly ok: false; readonly error: E };
export type Result<T, E> = Ok<T> | Err<E>;

export function ok<T>(value: T): Ok<T>   { return { ok: true,  value }; }
export function err<E>(error: E): Err<E> { return { ok: false, error }; }

// ------------------------------------------------------------------
// § 4  PIPELINE ERROR HIERARCHY
// ------------------------------------------------------------------

export type MiddlewareErrorKind =
  | "validation_failed"
  | "enrichment_failed"
  | "handler_failed"
  | "timeout";

export interface PipelineError {
  readonly kind:    MiddlewareErrorKind;
  readonly message: string;
  readonly eventId: EventId;
}

// ------------------------------------------------------------------
// § 5  MIDDLEWARE
// ------------------------------------------------------------------

/**
 * A middleware receives a DomainEvent and a `next` continuation.
 * It MUST call next(event) to pass control downstream, or return
 * Err<PipelineError> to short-circuit the pipeline.
 *
 * The return type is always Promise<Result<void, PipelineError>>.
 */
export type MiddlewareFn = (
  event: DomainEvent,
  next:  (event: DomainEvent) => Promise<Result<void, PipelineError>>
) => Promise<Result<void, PipelineError>>;

// ------------------------------------------------------------------
// § 6  TYPED HANDLER REGISTRY
// ------------------------------------------------------------------

/**
 * A handler map must supply exactly one handler per event kind.
 * Each handler receives the *specific* event type (not the union).
 *
 * TODO: define HandlerMap so that:
 *   - It is a mapped type over DomainEvent["kind"]
 *   - Each key K maps to a function that accepts the specific event
 *     whose `kind === K`, not the whole union.
 *   - Return type is Promise<Result<void, PipelineError>>
 *
 * HINT: Use a distributive conditional type or Extract<> to narrow
 * the event type per key.
 */
// TODO: replace `unknown` with the correct mapped/conditional type
export type HandlerMap = unknown;

// ------------------------------------------------------------------
// § 7  DEAD-LETTER QUEUE ENTRY
// ------------------------------------------------------------------

export interface DeadLetterEntry {
  readonly event:      DomainEvent;
  readonly finalError: PipelineError;
  readonly attempts:   RetryCount;
  readonly deadAt:     Timestamp;
}

// ------------------------------------------------------------------
// § 8  PIPELINE CONFIGURATION
// ------------------------------------------------------------------

export interface PipelineConfig {
  /** Maximum number of times to attempt an event (1 = no retries). */
  readonly maxAttempts: RetryCount;
  /** Milliseconds to wait between retries (simple fixed delay). */
  readonly retryDelayMs: number;
  /** Ordered list of middleware to run before the handler. */
  readonly middleware: ReadonlyArray<MiddlewareFn>;
  /** The handler registry — must be exhaustive over DomainEvent["kind"]. */
  readonly handlers: HandlerMap;
}

// ------------------------------------------------------------------
// § 9  PIPELINE STATE (returned by createPipeline)
// ------------------------------------------------------------------

export interface Pipeline {
  /**
   * Process a single event through the middleware chain and then
   * dispatch to the matching handler.
   *
   * REQUIREMENT 5:
   *   - Run each middleware in order, threading the (possibly mutated)
   *     event through the `next` continuation.
   *   - If any middleware returns Err, abort immediately (do NOT call
   *     the handler) and treat the whole attempt as failed.
   *   - After all middleware pass, call handlers[event.kind](event).
   *   - On failure, wait `retryDelayMs` ms then retry up to
   *     `maxAttempts` total attempts.
   *   - If all attempts fail, push a DeadLetterEntry to the DLQ and
   *     return the final Err.
   *   - On success, return Ok<void>.
   */
  process(event: DomainEvent): Promise<Result<void, PipelineError>>;

  /**
   * REQUIREMENT 6:
   * Return a *readonly* snapshot of the current dead-letter queue
   * (entries in insertion order).
   */
  getDeadLetterQueue(): ReadonlyArray<DeadLetterEntry>;

  /**
   * REQUIREMENT 7:
   * Drain (clear) the dead-letter queue and return the drained entries.
   * After this call getDeadLetterQueue() must return [].
   */
  drainDeadLetterQueue(): ReadonlyArray<DeadLetterEntry>;
}

// ------------------------------------------------------------------
// § 10  FACTORY FUNCTION
// ------------------------------------------------------------------

/**
 * TODO: implement createPipeline
 *
 * REQUIREMENT 8:
 *   - Accept a PipelineConfig and return a Pipeline object.
 *   - The internal DLQ must NOT be accessible except through the
 *     Pipeline interface methods.
 *   - Use closure-based encapsulation (no classes required, but allowed).
 *
 * REQUIREMENT 9 — composing the middleware chain:
 *   - Build a function `runChain(event)` that threads the event through
 *     each middleware in config.middleware order, with the final `next`
 *     being the handler dispatch step.
 *   - Each middleware must receive the event forwarded by the previous
 *     middleware's `next(event)` call, allowing upstream middleware to
 *     transform the event before it reaches the handler.
 *
 * REQUIREMENT 10 — exhaustive handler dispatch:
 *   - Dispatch must be exhaustive: a switch/if on event.kind with a
 *     never-typed default branch that throws — the compiler must catch
 *     any missing kind at compile time.
 */
export function createPipeline(config: PipelineConfig): Pipeline {
  throw new Error("TODO");
}

// ------------------------------------------------------------------
// § 11  UTILITY — buildMiddleware helpers (implement these)
// ------------------------------------------------------------------

/**
 * TODO: implement loggingMiddleware
 *
 * REQUIREMENT 11:
 *   - Log `[kind] eventId` to console.log before calling next.
 *   - Always call next and return its result (pass-through middleware).
 */
export const loggingMiddleware: MiddlewareFn = async (event, next) => {
  throw new Error("TODO");
};

/**
 * TODO: implement tenantFilterMiddleware
 *
 * REQUIREMENT 12:
 *   - Accept a Set<TenantId> of allowed tenants.
 *   - Return a MiddlewareFn that short-circuits with
 *     Err({ kind: "validation_failed", message: "Tenant not allowed: <tenantId>", eventId })
 *     if event.tenantId is NOT in the allowed set.
 *   - Otherwise call next and return its result.
 */
export function tenantFilterMiddleware(allowed: ReadonlySet<TenantId>): MiddlewareFn {
  throw new Error("TODO");
}

/**
 * TODO: implement timingMiddleware
 *
 * REQUIREMENT 13:
 *   - Measure wall-clock time (Date.now()) around the next() call.
 *   - After next() resolves, log `[TIMING] eventId took Xms` to console.log.
 *   - Return next()'s result unchanged.
 */
export const timingMiddleware: MiddlewareFn = async (event, next) => {
  throw new Error("TODO");
};
