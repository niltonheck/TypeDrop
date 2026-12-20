// ─── Branded primitives ───────────────────────────────────────────────────────

/** Milliseconds-since-epoch timestamp (number brand). */
type EpochMs = number & { readonly __brand: "EpochMs" };

/** Duration in milliseconds (number brand). */
type TtlMs = number & { readonly __brand: "TtlMs" };

/**
 * Opaque cache key derived from a template literal.
 * Form: `"<resource>:<id>"` — e.g. `"user:42"` or `"product:abc"`.
 */
type CacheKey = `${string}:${string}` & { readonly __brand: "CacheKey" };

// ─── Helper constructors (implement these) ────────────────────────────────────

/** Cast a plain number to EpochMs. */
export function epochMs(n: number): EpochMs {
  // TODO: return n as EpochMs
  throw new Error("not implemented");
}

/** Cast a plain number to TtlMs. */
export function ttlMs(n: number): TtlMs {
  // TODO: return n as TtlMs
  throw new Error("not implemented");
}

/**
 * Build a CacheKey from a resource name and an id.
 * Requirement 1: The resulting string must satisfy the `"<resource>:<id>"` template.
 * Requirement 2: Throw a TypeError if either part is an empty string.
 */
export function makeCacheKey(resource: string, id: string): CacheKey {
  // TODO
  throw new Error("not implemented");
}

// ─── Cache entry ──────────────────────────────────────────────────────────────

/** A single entry stored in the cache. Generic over the response payload T. */
export interface CacheEntry<T> {
  readonly key: CacheKey;
  readonly value: T;
  /** Absolute expiry time (storedAt + ttl). */
  readonly expiresAt: EpochMs;
  /** Wall-clock time the entry was stored. */
  readonly storedAt: EpochMs;
  /** Original TTL so callers can inspect it. */
  readonly ttl: TtlMs;
}

// ─── Lookup result (discriminated union) ─────────────────────────────────────

/**
 * Requirement 3: Model every possible outcome of a cache lookup as a
 * discriminated union on the `status` field:
 *
 *   - "hit"   — entry exists and is still fresh.
 *   - "stale" — entry exists but has expired; carries a `revalidating` boolean
 *               indicating whether a background refresh was triggered.
 *   - "miss"  — no entry exists for the key.
 *
 * All three variants must carry the `key` that was looked up.
 * "hit" and "stale" must also carry the `entry` (typed CacheEntry<T>).
 */
export type LookupResult<T> =
  // TODO: define the three variants
  never;

// ─── Hit/Miss report ─────────────────────────────────────────────────────────

/**
 * Requirement 4: A snapshot report produced by `getReport()`.
 * Fields:
 *   - hits        : number of successful fresh lookups since last reset
 *   - misses      : number of lookups that found no entry
 *   - staleServed : number of lookups that returned a stale entry
 *   - hitRate     : hits / (hits + misses + staleServed), or 0 if no lookups yet
 *   - topKeys     : the top-3 most-frequently accessed keys (by total lookup count,
 *                   regardless of hit/miss/stale), sorted descending
 */
export interface CacheReport {
  readonly hits: number;
  readonly misses: number;
  readonly staleServed: number;
  readonly hitRate: number;
  readonly topKeys: CacheKey[];
}

// ─── Stale-while-revalidate policy ───────────────────────────────────────────

/**
 * Requirement 5: Options accepted by `lookup`.
 *   - `now`         : the current time (EpochMs) — injected so the cache is
 *                     testable without real clocks.
 *   - `revalidate`  : optional async callback invoked in the background when
 *                     a stale entry is found. It receives the stale entry and
 *                     should call `store` to refresh it. The cache must NOT
 *                     await this callback — it fires and forgets.
 */
export interface LookupOptions<T> {
  now: EpochMs;
  revalidate?: (stale: CacheEntry<T>) => Promise<void>;
}

// ─── The Cache class ─────────────────────────────────────────────────────────

/**
 * Requirement 6: Implement a generic, in-memory TypedCache<T>.
 *
 * Constructor accepts an optional `defaultTtl: TtlMs` (default: 60_000 ms).
 *
 * Methods to implement:
 *
 *   store(key, value, options?): void
 *     - options may carry `ttl?: TtlMs` and `now?: EpochMs`
 *     - if ttl is omitted, use defaultTtl
 *     - if now is omitted, use Date.now() cast to EpochMs
 *     - Requirement 7: Overwrites any existing entry for the same key.
 *
 *   lookup(key, options): LookupResult<T>
 *     - Returns "hit" if entry exists and expiresAt > now.
 *     - Returns "stale" if entry exists and expiresAt <= now;
 *       if options.revalidate is provided, call it (fire-and-forget).
 *     - Returns "miss" if no entry exists.
 *     - Requirement 8: Increments the internal counters used by getReport().
 *     - Requirement 9: Tracks per-key access counts for topKeys.
 *
 *   delete(key): boolean
 *     - Removes the entry. Returns true if it existed, false otherwise.
 *
 *   purgeExpired(now: EpochMs): number
 *     - Removes all entries where expiresAt <= now.
 *     - Returns the count of removed entries.
 *     - Requirement 10: Does NOT affect hit/miss counters.
 *
 *   getReport(): CacheReport
 *     - Returns a snapshot of current stats.
 *     - hitRate is rounded to 4 decimal places.
 *     - topKeys contains at most 3 keys, sorted by total access count descending.
 *
 *   resetStats(): void
 *     - Zeroes all counters (hits, misses, staleServed, per-key access counts).
 *     - Does NOT evict any entries.
 */
export class TypedCache<T> {
  // TODO: private fields

  constructor(defaultTtl?: TtlMs) {
    // TODO
    throw new Error("not implemented");
  }

  store(
    key: CacheKey,
    value: T,
    options?: { ttl?: TtlMs; now?: EpochMs }
  ): void {
    // TODO
    throw new Error("not implemented");
  }

  lookup(key: CacheKey, options: LookupOptions<T>): LookupResult<T> {
    // TODO
    throw new Error("not implemented");
  }

  delete(key: CacheKey): boolean {
    // TODO
    throw new Error("not implemented");
  }

  purgeExpired(now: EpochMs): number {
    // TODO
    throw new Error("not implemented");
  }

  getReport(): CacheReport {
    // TODO
    throw new Error("not implemented");
  }

  resetStats(): void {
    // TODO
    throw new Error("not implemented");
  }
}
