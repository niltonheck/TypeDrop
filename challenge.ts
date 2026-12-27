// ============================================================
// Typed API Rate Limiter: Token Buckets, Sliding Windows & Client Report
// ============================================================
// REQUIREMENTS
// ------------
// 1. Define a branded numeric type `TokenCount` (whole tokens, never fractional).
// 2. Define a branded numeric type `WindowMs` (milliseconds, always positive).
// 3. Define a discriminated union `RateLimitPolicy` with two variants:
//    - { kind: "token-bucket"; capacity: TokenCount; refillRate: TokenCount; refillIntervalMs: WindowMs }
//      (refillRate tokens are added every refillIntervalMs milliseconds, up to capacity)
//    - { kind: "sliding-window"; limit: TokenCount; windowMs: WindowMs }
//      (at most `limit` requests allowed within the last `windowMs` milliseconds)
// 4. Define `ApiClient` with fields:
//    - id: string (unique client identifier)
//    - name: string
//    - policy: RateLimitPolicy
// 5. Define a discriminated union `RequestOutcome` with variants:
//    - { status: "allowed"; clientId: string; timestampMs: number; tokensRemaining: TokenCount }
//    - { status: "throttled"; clientId: string; timestampMs: number; reason: ThrottleReason }
// 6. Define a string union `ThrottleReason`:
//    - "bucket-empty"   (token-bucket client ran out of tokens)
//    - "window-exceeded" (sliding-window client exceeded the per-window limit)
// 7. Define `ClientSnapshot` — the runtime state tracked per client:
//    - clientId: string
//    - policy: RateLimitPolicy
//    - For token-bucket: tokensAvailable: TokenCount; lastRefillMs: number
//    - For sliding-window: requestTimestamps: readonly number[]
//    Use a discriminated union keyed on `policy.kind` to keep the state tightly coupled
//    to the policy (no optional fields).
// 8. Implement `createRateLimiter()` which returns a `RateLimiter` object (see interface below).
// 9. `RateLimiter.registerClient(client: ApiClient): void`
//    - Registers a client and initialises its snapshot.
//    - Token-bucket: tokensAvailable starts at full capacity; lastRefillMs = nowMs.
//    - Sliding-window: requestTimestamps starts empty.
//    - Throws a typed `RateLimiterError` if the client id is already registered.
// 10. `RateLimiter.handleRequest(clientId: string, nowMs: number): RequestOutcome`
//     - For token-bucket clients:
//       a. First, refill tokens: compute elapsed = nowMs - lastRefillMs,
//          add floor(elapsed / refillIntervalMs) * refillRate tokens (capped at capacity),
//          update lastRefillMs accordingly.
//       b. If tokensAvailable >= 1, deduct 1 token and return "allowed".
//       c. Otherwise return "throttled" with reason "bucket-empty".
//     - For sliding-window clients:
//       a. Prune timestamps older than (nowMs - windowMs).
//       b. If count < limit, record the new timestamp and return "allowed".
//       c. Otherwise return "throttled" with reason "window-exceeded".
//     - Throws a typed `RateLimiterError` if the clientId is not registered.
// 11. `RateLimiter.generateReport(nowMs: number): RateLimiterReport`
//     - Returns a report (see `RateLimiterReport` below) computed from the full
//       outcome history recorded by `handleRequest`.
// 12. Define `RateLimiterReport` with:
//     - generatedAtMs: number
//     - totalRequests: number
//     - totalAllowed: number
//     - totalThrottled: number
//     - clientSummaries: ReadonlyArray<ClientSummary>
// 13. Define `ClientSummary` with:
//     - clientId: string
//     - clientName: string
//     - policyKind: RateLimitPolicy["kind"]
//     - requests: number
//     - allowed: number
//     - throttled: number
//     - throttleRate: number          // throttled / requests, or 0 if requests === 0
//     - violations: ReadonlyArray<PolicyViolation>
// 14. Define `PolicyViolation` — a record of each throttle event:
//     - timestampMs: number
//     - reason: ThrottleReason
// 15. Define typed error class `RateLimiterError` with:
//     - message: string
//     - code: RateLimiterErrorCode
// 16. Define string union `RateLimiterErrorCode`:
//     - "CLIENT_ALREADY_REGISTERED"
//     - "CLIENT_NOT_FOUND"
// ============================================================

// --- Branded Types ---

declare const __tokenCount: unique symbol;
declare const __windowMs: unique symbol;

export type TokenCount = number & { readonly [__tokenCount]: true };
export type WindowMs  = number & { readonly [__windowMs]: true };

/** Cast a whole number to TokenCount. Throws at runtime if value < 0 or not an integer. */
export function toTokenCount(n: number): TokenCount {
  if (!Number.isInteger(n) || n < 0) throw new Error(`Invalid TokenCount: ${n}`);
  return n as TokenCount;
}

/** Cast a positive number to WindowMs. Throws at runtime if value <= 0. */
export function toWindowMs(n: number): WindowMs {
  if (n <= 0) throw new Error(`Invalid WindowMs: ${n}`);
  return n as WindowMs;
}

// --- Policy Variants ---

export type TokenBucketPolicy = {
  readonly kind: "token-bucket";
  readonly capacity: TokenCount;
  readonly refillRate: TokenCount;
  readonly refillIntervalMs: WindowMs;
};

export type SlidingWindowPolicy = {
  readonly kind: "sliding-window";
  readonly limit: TokenCount;
  readonly windowMs: WindowMs;
};

export type RateLimitPolicy = TokenBucketPolicy | SlidingWindowPolicy;

// --- Client ---

export type ApiClient = {
  readonly id: string;
  readonly name: string;
  readonly policy: RateLimitPolicy;
};

// --- Outcome ---

export type ThrottleReason = "bucket-empty" | "window-exceeded";

export type RequestOutcome =
  | { readonly status: "allowed";   readonly clientId: string; readonly timestampMs: number; readonly tokensRemaining: TokenCount }
  | { readonly status: "throttled"; readonly clientId: string; readonly timestampMs: number; readonly reason: ThrottleReason };

// --- Client Snapshot (discriminated by policy kind) ---

export type TokenBucketSnapshot = {
  readonly clientId: string;
  readonly policy: TokenBucketPolicy;
  tokensAvailable: TokenCount;
  lastRefillMs: number;
};

export type SlidingWindowSnapshot = {
  readonly clientId: string;
  readonly policy: SlidingWindowPolicy;
  requestTimestamps: number[];
};

export type ClientSnapshot = TokenBucketSnapshot | SlidingWindowSnapshot;

// --- Report Types ---

export type PolicyViolation = {
  readonly timestampMs: number;
  readonly reason: ThrottleReason;
};

export type ClientSummary = {
  readonly clientId: string;
  readonly clientName: string;
  readonly policyKind: RateLimitPolicy["kind"];
  readonly requests: number;
  readonly allowed: number;
  readonly throttled: number;
  readonly throttleRate: number;
  readonly violations: ReadonlyArray<PolicyViolation>;
};

export type RateLimiterReport = {
  readonly generatedAtMs: number;
  readonly totalRequests: number;
  readonly totalAllowed: number;
  readonly totalThrottled: number;
  readonly clientSummaries: ReadonlyArray<ClientSummary>;
};

// --- Error Types ---

export type RateLimiterErrorCode =
  | "CLIENT_ALREADY_REGISTERED"
  | "CLIENT_NOT_FOUND";

export class RateLimiterError extends Error {
  constructor(
    message: string,
    public readonly code: RateLimiterErrorCode
  ) {
    super(message);
    this.name = "RateLimiterError";
  }
}

// --- RateLimiter Interface ---

export interface RateLimiter {
  registerClient(client: ApiClient): void;
  handleRequest(clientId: string, nowMs: number): RequestOutcome;
  generateReport(nowMs: number): RateLimiterReport;
}

// --- TODO: Implement this function ---

/**
 * Creates and returns a new RateLimiter instance.
 * All state (snapshots, outcome history, registered clients) is encapsulated inside.
 */
export function createRateLimiter(): RateLimiter {
  // TODO: implement
  throw new Error("Not implemented");
}
