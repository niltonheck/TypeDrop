// ============================================================
// Typed Movie Night: Watchlist Curation, Rating Aggregation
// & Recommendation Tags
// ============================================================
// REQUIREMENTS
// 1. Define the core domain types exactly as described in the
//    type stubs below — do NOT use `any` or `as`.
// 2. Implement `addToWatchlist` — creates a new WatchlistEntry
//    with status "unwatched".
// 3. Implement `markWatched` — transitions an entry to "watched"
//    and records the rating (1–10, integers only) and watchedAt
//    date. Return a typed Result<WatchlistEntry, WatchlistError>.
// 4. Implement `aggregateStats` — computes WatchlistStats over
//    the full watchlist in a single pass.
// 5. Implement `getRecommendationTags` — derives a
//    RecommendationTag[] from a watched entry's data.
// ============================================================

// ------ Branded primitive ------

/** An integer in the closed range [1, 10]. */
type Rating = number & { readonly __brand: "Rating" };

/** Safely construct a Rating; returns undefined if out of range. */
export function makeRating(n: number): Rating | undefined {
  // TODO: return undefined if n is not an integer in [1,10]
  // Otherwise cast via the ONLY allowed type assertion in this file:
  //   return n as Rating;
  throw new Error("TODO");
}

// ------ Discriminated union: watch status ------

export type Unwatched = {
  readonly status: "unwatched";
};

export type Watched = {
  readonly status: "watched";
  readonly rating: Rating;
  readonly watchedAt: Date;
};

export type WatchStatus = Unwatched | Watched;

// ------ Film metadata ------

export type Genre =
  | "action"
  | "comedy"
  | "drama"
  | "horror"
  | "sci-fi"
  | "documentary"
  | "animation"
  | "thriller";

export type Film = {
  readonly id: string;
  readonly title: string;
  readonly year: number;
  readonly genres: readonly [Genre, ...Genre[]]; // at least one genre
  readonly runtimeMinutes: number;
};

// ------ Watchlist entry ------

export type WatchlistEntry = Film & WatchStatus;

// ------ Error type ------

export type WatchlistError =
  | { readonly kind: "already-watched"; readonly entryId: string }
  | { readonly kind: "invalid-rating"; readonly provided: number }
  | { readonly kind: "film-not-found"; readonly filmId: string };

// ------ Result type ------

export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

// ------ Aggregated stats ------

export type WatchlistStats = {
  readonly totalFilms: number;
  readonly watchedCount: number;
  readonly unwatchedCount: number;
  /** Average rating across all watched films; undefined if none watched. */
  readonly averageRating: number | undefined;
  /** Total runtime (minutes) of watched films only. */
  readonly watchedRuntimeMinutes: number;
  /** The highest-rated watched entry; undefined if none watched. */
  readonly topRatedEntry: WatchlistEntry & Watched | undefined;
};

// ------ Recommendation tags ------

export type RecommendationTag =
  | "must-watch"      // rating >= 9
  | "highly-rated"    // rating >= 7
  | "quick-watch"     // runtimeMinutes <= 90
  | "long-haul"       // runtimeMinutes > 150
  | "recent-watch"    // watched within the last 30 days
  | "classic"         // year <= 1990
  | "new-release";    // year >= 2023

// ============================================================
// IMPLEMENT THE FUNCTIONS BELOW
// ============================================================

/**
 * REQUIREMENT 2
 * Creates a new WatchlistEntry for the given Film with status "unwatched".
 */
export function addToWatchlist(film: Film): WatchlistEntry {
  // TODO
  throw new Error("TODO");
}

/**
 * REQUIREMENT 3
 * Transitions an existing WatchlistEntry to "watched".
 *
 * Rules:
 * - If the entry is already "watched", return an `already-watched` error.
 * - If `rawRating` is not a valid Rating (integer 1–10), return an
 *   `invalid-rating` error.
 * - Otherwise return the updated entry (a new object — treat as immutable).
 */
export function markWatched(
  entry: WatchlistEntry,
  rawRating: number,
  watchedAt: Date
): Result<WatchlistEntry, WatchlistError> {
  // TODO
  throw new Error("TODO");
}

/**
 * REQUIREMENT 4
 * Computes WatchlistStats over the entire watchlist in a SINGLE PASS
 * (one loop / one reduce — do not iterate the array more than once).
 */
export function aggregateStats(watchlist: readonly WatchlistEntry[]): WatchlistStats {
  // TODO
  throw new Error("TODO");
}

/**
 * REQUIREMENT 5
 * Derives RecommendationTag[] from a watched entry.
 * Tags are NOT mutually exclusive — an entry may have several.
 * Return tags in the order they appear in the RecommendationTag union above.
 *
 * Note: accepts only entries that are confirmed "watched" (intersection type).
 */
export function getRecommendationTags(
  entry: WatchlistEntry & Watched
): RecommendationTag[] {
  // TODO
  throw new Error("TODO");
}
