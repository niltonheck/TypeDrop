// ============================================================
// Typed Feature Flag Engine
// challenge.ts — fill in every TODO; do NOT use `any` or `as`
// Compiles under: strict: true
// ============================================================

// ------------------------------------------------------------------
// 1. BRANDED TYPES
// ------------------------------------------------------------------

/** Opaque identifier for a feature flag. */
export type FlagKey = string & { readonly __brand: "FlagKey" };

/** Opaque identifier for a user. */
export type UserId = string & { readonly __brand: "UserId" };

/** A percentage in the range [0, 100]. */
export type Percentage = number & { readonly __brand: "Percentage" };

/**
 * TODO 1 — Implement brand constructors.
 * Each must validate its input and throw a TypeError with a descriptive
 * message if the value is invalid (e.g. Percentage must be 0–100 inclusive).
 */
export function toFlagKey(s: string): FlagKey {
  // TODO
  throw new Error("not implemented");
}

export function toUserId(s: string): UserId {
  // TODO
  throw new Error("not implemented");
}

export function toPercentage(n: number): Percentage {
  // TODO
  throw new Error("not implemented");
}

// ------------------------------------------------------------------
// 2. USER CONTEXT
// ------------------------------------------------------------------

/** Attribute values a user context may carry. */
export type AttributeValue = string | number | boolean | ReadonlyArray<string>;

/**
 * A user's evaluation context.
 * `attributes` is an open-ended record of typed values.
 */
export interface UserContext {
  readonly id: UserId;
  readonly attributes: Readonly<Record<string, AttributeValue>>;
}

// ------------------------------------------------------------------
// 3. TARGETING RULES — discriminated union
// ------------------------------------------------------------------

/**
 * A rule that matches when the named attribute equals one of the
 * listed values (string comparison or numeric equality).
 */
export interface AttributeMatchRule {
  readonly kind: "attribute_match";
  readonly attribute: string;
  readonly values: ReadonlyArray<string | number>;
}

/**
 * A rule that matches when the user's id is in the explicit list.
 */
export interface UserIdOverrideRule {
  readonly kind: "user_id_override";
  readonly userIds: ReadonlyArray<UserId>;
}

/**
 * A rule that matches based on a deterministic percentage rollout.
 * Users are bucketed by hashing their id; the flag serves `true`
 * when `bucket(userId) < threshold`.
 */
export interface PercentageRolloutRule {
  readonly kind: "percentage_rollout";
  readonly threshold: Percentage;
}

/**
 * A rule that always matches — used as a catch-all default.
 */
export interface DefaultRule {
  readonly kind: "default";
  readonly serve: boolean;
}

export type TargetingRule =
  | AttributeMatchRule
  | UserIdOverrideRule
  | PercentageRolloutRule
  | DefaultRule;

// ------------------------------------------------------------------
// 4. FLAG DEFINITION
// ------------------------------------------------------------------

export interface FeatureFlag {
  readonly key: FlagKey;
  /** When false the flag is OFF for everyone — skip all rules. */
  readonly enabled: boolean;
  /**
   * Rules are evaluated in order; the first match wins.
   * If no rule matches, the flag evaluates to `false`.
   */
  readonly rules: ReadonlyArray<TargetingRule>;
}

// ------------------------------------------------------------------
// 5. EVALUATION RESULT
// ------------------------------------------------------------------

/** Why the flag resolved to its value. */
export type EvaluationReason =
  | { readonly kind: "flag_disabled" }
  | { readonly kind: "rule_match"; readonly ruleIndex: number; readonly ruleKind: TargetingRule["kind"] }
  | { readonly kind: "no_match" };

export interface EvaluationResult {
  readonly flagKey: FlagKey;
  readonly userId: UserId;
  readonly value: boolean;
  readonly reason: EvaluationReason;
  readonly evaluatedAt: Date;
}

// ------------------------------------------------------------------
// 6. AUDIT LOG
// ------------------------------------------------------------------

/**
 * The audit log accumulates every EvaluationResult produced during
 * the lifetime of the engine instance.
 */
export interface AuditLog {
  /** Append one entry. */
  record(entry: EvaluationResult): void;
  /** Return all entries, optionally filtered by flagKey. */
  query(flagKey?: FlagKey): ReadonlyArray<EvaluationResult>;
  /** Return the most recent evaluation for a given user+flag pair, or undefined. */
  latest(flagKey: FlagKey, userId: UserId): EvaluationResult | undefined;
}

/**
 * TODO 2 — Implement createAuditLog(): AuditLog
 * Requirements:
 *  a. Internally stores entries in insertion order.
 *  b. `query` with no argument returns all entries.
 *  c. `query(flagKey)` returns only entries matching that key.
 *  d. `latest` returns the last entry recorded for the pair, or undefined.
 */
export function createAuditLog(): AuditLog {
  // TODO
  throw new Error("not implemented");
}

// ------------------------------------------------------------------
// 7. PERCENTAGE BUCKET HELPER
// ------------------------------------------------------------------

/**
 * TODO 3 — Implement bucket(userId: UserId): number
 *
 * Returns a stable integer in [0, 100) derived from the userId string.
 * Use the following djb2-style hash (no external libraries):
 *
 *   let h = 5381;
 *   for (const ch of userId) {
 *     h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;  // keep 32-bit unsigned
 *   }
 *   return h % 100;
 *
 * This must be a pure function (same input → same output).
 */
export function bucket(userId: UserId): number {
  // TODO
  throw new Error("not implemented");
}

// ------------------------------------------------------------------
// 8. RULE MATCHING
// ------------------------------------------------------------------

/**
 * TODO 4 — Implement matchRule(rule: TargetingRule, user: UserContext): boolean
 *
 * Requirements:
 *  a. AttributeMatchRule — look up `rule.attribute` in `user.attributes`;
 *     return true if the value is a string or number that appears in `rule.values`.
 *     If the attribute is missing or is an array/boolean, return false.
 *  b. UserIdOverrideRule — return true iff `user.id` is in `rule.userIds`.
 *  c. PercentageRolloutRule — return true iff `bucket(user.id) < rule.threshold`.
 *  d. DefaultRule — return `rule.serve`.
 *  e. The function must be exhaustively typed — the compiler should catch
 *     any unhandled TargetingRule variant.
 */
export function matchRule(rule: TargetingRule, user: UserContext): boolean {
  // TODO
  throw new Error("not implemented");
}

// ------------------------------------------------------------------
// 9. FLAG EVALUATION
// ------------------------------------------------------------------

/**
 * TODO 5 — Implement evaluateFlag(flag: FeatureFlag, user: UserContext): EvaluationResult
 *
 * Requirements:
 *  a. If `flag.enabled === false`, immediately return value=false,
 *     reason={ kind: "flag_disabled" }.
 *  b. Iterate `flag.rules` in order; for the first rule where matchRule
 *     returns true, return value from the rule:
 *       - AttributeMatchRule  → value: true
 *       - UserIdOverrideRule  → value: true
 *       - PercentageRolloutRule → value: true
 *       - DefaultRule         → value: rule.serve
 *     reason={ kind: "rule_match", ruleIndex: i, ruleKind: rule.kind }
 *  c. If no rule matches, return value=false, reason={ kind: "no_match" }.
 *  d. `evaluatedAt` must be set to `new Date()` at the moment of evaluation.
 */
export function evaluateFlag(flag: FeatureFlag, user: UserContext): EvaluationResult {
  // TODO
  throw new Error("not implemented");
}

// ------------------------------------------------------------------
// 10. FLAG ENGINE — generic bulk evaluation
// ------------------------------------------------------------------

/**
 * A registry of flags keyed by their FlagKey.
 */
export type FlagRegistry = ReadonlyMap<FlagKey, FeatureFlag>;

/**
 * Maps each FlagKey K to its boolean evaluation result.
 * TODO 6 — Replace `unknown` with a mapped type so that
 *   EvaluationMap<"flag-a" | "flag-b"> === { "flag-a": boolean; "flag-b": boolean }
 */
export type EvaluationMap<K extends string> = {
  // TODO: replace `unknown` with the correct mapped type
  [P in K]: unknown;
};

/**
 * TODO 7 — Implement evaluateAll<K extends FlagKey>(
 *   keys: ReadonlyArray<K>,
 *   user: UserContext,
 *   registry: FlagRegistry,
 *   log: AuditLog
 * ): EvaluationMap<K>
 *
 * Requirements:
 *  a. For each key in `keys`, look up the flag in `registry`.
 *  b. If the flag is not found, treat it as a disabled flag
 *     (value=false, reason={ kind: "flag_disabled" }).
 *     Construct a synthetic EvaluationResult for the audit log.
 *  c. Record every EvaluationResult in `log`.
 *  d. Return an object whose keys are the provided flag keys and
 *     values are the boolean evaluation results.
 *  e. The return type must be EvaluationMap<K> — no type assertions.
 */
export function evaluateAll<K extends FlagKey>(
  keys: ReadonlyArray<K>,
  user: UserContext,
  registry: FlagRegistry,
  log: AuditLog
): EvaluationMap<K> {
  // TODO
  throw new Error("not implemented");
}

// ------------------------------------------------------------------
// 11. AUDIT ANALYTICS — single-pass aggregation
// ------------------------------------------------------------------

export interface FlagStats {
  readonly flagKey: FlagKey;
  readonly totalEvaluations: number;
  readonly trueCount: number;
  readonly falseCount: number;
  /** Percentage of evaluations that returned true, rounded to 2 decimal places. */
  readonly trueRate: number;
  /** Count of evaluations grouped by EvaluationReason["kind"]. */
  readonly reasonCounts: Readonly<Record<EvaluationReason["kind"], number>>;
}

/**
 * TODO 8 — Implement aggregateStats(log: AuditLog): ReadonlyArray<FlagStats>
 *
 * Requirements:
 *  a. Process log.query() in a SINGLE PASS (one iteration over entries).
 *  b. Produce one FlagStats per unique flagKey.
 *  c. `trueRate` = (trueCount / totalEvaluations) * 100, rounded with
 *     Math.round(...  * 100) / 100.
 *  d. `reasonCounts` must include all three reason kinds as keys,
 *     defaulting to 0 for any kind that never appeared.
 *  e. Return array order is not specified.
 */
export function aggregateStats(log: AuditLog): ReadonlyArray<FlagStats> {
  // TODO
  throw new Error("not implemented");
}
