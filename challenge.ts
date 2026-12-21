// ============================================================
// Typed API Rate Limiter: Token Buckets, Sliding Windows & Quota Reports
// ============================================================
// REQUIREMENTS
// 1. Define branded numeric types: `Tokens` (floating-point capacity),
//    `WindowMs` (millisecond duration), and `TenantId` (string brand).
// 2. Define a discriminated union `QuotaPolicy` with two variants:
//    - "token-bucket"   → { refillRate: Tokens; capacity: Tokens; windowMs: WindowMs }
//    - "sliding-window" → { maxRequests: number; windowMs: WindowMs }
// 3. Define a discriminated union `EnforcementDecision` with three variants:
//    - "allowed"   → { remaining: Tokens | number; resetAt: number }
//    - "throttled" → { retryAfterMs: number; reason: string }
//    - "rejected"  → { reason: string; violationCount: number }
// 4. Implement `createRateLimiter(policy: QuotaPolicy)` — a factory that
//    returns a `RateLimiter` object (see interface below). The limiter must
//    close over its own mutable state; do NOT use module-level state.
// 5. `RateLimiter.check(tenantId, nowMs)` must:
//    - For "token-bucket": consume 1 token, refill proportionally to elapsed
//      time since last check, cap at capacity. Return "allowed" if tokens ≥ 1
//      before consuming, "throttled" otherwise (retryAfterMs = ms until 1
//      token refills, reason = "token bucket empty").
//    - For "sliding-window": record the timestamp, evict entries older than
//      windowMs, then return "allowed" if count ≤ maxRequests (after adding
//      current), "throttled" if count > maxRequests by ≤ 50 %, "rejected"
//      if count > maxRequests by > 50 % (reason = "quota exceeded",
//      violationCount = excess over maxRequests).
// 6. `RateLimiter.report(tenantId)` returns a `QuotaReport` for that tenant:
//    - totalRequests, allowedRequests, throttledRequests, rejectedRequests
//    - policySnapshot: a readonly copy of the policy (use `Readonly<QuotaPolicy>`)
//    - topViolationTenants is NOT part of per-tenant report (see #7).
// 7. `RateLimiter.summary()` returns a `GatewaySummary`:
//    - perTenant: Record<TenantId, QuotaReport>
//    - topViolationTenants: TenantId[] (sorted desc by rejected+throttled, top 3)
//    - overallAllowRate: number (0–1, two decimal places via Math.round)
// 8. All counter state per tenant must be stored in a Map keyed by TenantId.
//    Use the `satisfies` operator at least once to validate a constant config.
// ============================================================

// --- Branded Types ---

// TODO: declare `Tokens` brand
export type Tokens = number & { readonly __brand: "Tokens" };

// TODO: declare `WindowMs` brand
export type WindowMs = number & { readonly __brand: "WindowMs" };

// TODO: declare `TenantId` brand
export type TenantId = string & { readonly __brand: "TenantId" };

// --- Brand constructors (implement these) ---

export function tokens(n: number): Tokens {
  // TODO: validate n > 0, throw RangeError if not, then return branded value
  throw new Error("Not implemented");
}

export function windowMs(n: number): WindowMs {
  // TODO: validate n > 0, throw RangeError if not, then return branded value
  throw new Error("Not implemented");
}

export function tenantId(s: string): TenantId {
  // TODO: validate non-empty string, throw RangeError if not, return branded value
  throw new Error("Not implemented");
}

// --- Quota Policy ---

export type QuotaPolicy =
  | {
      readonly kind: "token-bucket";
      readonly refillRate: Tokens; // tokens per millisecond
      readonly capacity: Tokens;
      readonly windowMs: WindowMs;
    }
  | {
      readonly kind: "sliding-window";
      readonly maxRequests: number;
      readonly windowMs: WindowMs;
    };

// --- Enforcement Decision ---

export type EnforcementDecision =
  | {
      readonly kind: "allowed";
      readonly remaining: Tokens | number;
      readonly resetAt: number; // epoch ms when window/bucket resets
    }
  | {
      readonly kind: "throttled";
      readonly retryAfterMs: number;
      readonly reason: string;
    }
  | {
      readonly kind: "rejected";
      readonly reason: string;
      readonly violationCount: number;
    };

// --- Quota Report ---

export interface QuotaReport {
  readonly totalRequests: number;
  readonly allowedRequests: number;
  readonly throttledRequests: number;
  readonly rejectedRequests: number;
  readonly policySnapshot: Readonly<QuotaPolicy>;
}

// --- Gateway Summary ---

export interface GatewaySummary {
  readonly perTenant: Record<TenantId, QuotaReport>;
  readonly topViolationTenants: TenantId[];
  readonly overallAllowRate: number;
}

// --- Rate Limiter Interface ---

export interface RateLimiter {
  check(tenantId: TenantId, nowMs: number): EnforcementDecision;
  report(tenantId: TenantId): QuotaReport;
  summary(): GatewaySummary;
}

// --- Per-tenant mutable state (internal — not exported) ---

interface TenantState {
  totalRequests: number;
  allowedRequests: number;
  throttledRequests: number;
  rejectedRequests: number;
  // token-bucket specific
  currentTokens?: Tokens;
  lastCheckMs?: number;
  // sliding-window specific
  windowTimestamps?: number[];
}

// --- Factory ---

// TODO: implement createRateLimiter
export function createRateLimiter(policy: QuotaPolicy): RateLimiter {
  // Hint: close over a Map<TenantId, TenantState> here.
  // Use `satisfies` on a small internal config constant (e.g., default limits).
  throw new Error("Not implemented");
}

// --- Example config constant — use `satisfies` here ---

// TODO: define a DEFAULT_POLICIES constant that maps at least two well-known
// tenant keys to QuotaPolicy objects, validated with `satisfies`.
// e.g.:
// export const DEFAULT_POLICIES = { ... } satisfies Record<string, QuotaPolicy>;
