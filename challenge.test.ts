// challenge.test.ts
import {
  addToWatchlist,
  aggregateStats,
  getRecommendationTags,
  makeRating,
  markWatched,
  Film,
  WatchlistEntry,
  Watched,
} from "./challenge";

// ── Mock data ────────────────────────────────────────────────

const inception: Film = {
  id: "tt1375666",
  title: "Inception",
  year: 2010,
  genres: ["sci-fi", "thriller"],
  runtimeMinutes: 148,
};

const parasite: Film = {
  id: "tt6751668",
  title: "Parasite",
  year: 2019,
  genres: ["drama", "thriller"],
  runtimeMinutes: 132,
};

const run: Film = {
  id: "tt9777666",
  title: "Run",
  year: 2020,
  genres: ["thriller"],
  runtimeMinutes: 89,
};

const citizenKane: Film = {
  id: "tt0033467",
  title: "Citizen Kane",
  year: 1941,
  genres: ["drama"],
  runtimeMinutes: 119,
};

// ── Test 1: addToWatchlist produces an "unwatched" entry ─────

const entry1 = addToWatchlist(inception);
console.assert(
  entry1.status === "unwatched",
  `[T1] Expected status "unwatched", got "${entry1.status}"`
);
console.assert(
  entry1.id === inception.id && entry1.title === inception.title,
  "[T1] Film fields should be preserved on the watchlist entry"
);

// ── Test 2: markWatched happy path ───────────────────────────

const watchedResult = markWatched(entry1, 9, new Date("2025-06-01"));
console.assert(
  watchedResult.ok === true,
  "[T2] markWatched with valid rating should succeed"
);

if (watchedResult.ok) {
  const watched = watchedResult.value;
  console.assert(
    watched.status === "watched",
    `[T2] Expected status "watched", got "${watched.status}"`
  );
  // Narrow to Watched to access rating
  if (watched.status === "watched") {
    console.assert(
      watched.rating === 9,
      `[T2] Expected rating 9, got ${watched.rating}`
    );
  }
}

// ── Test 3: markWatched error paths ──────────────────────────

// Invalid rating
const badRatingResult = markWatched(entry1, 11, new Date());
console.assert(
  badRatingResult.ok === false && badRatingResult.error.kind === "invalid-rating",
  "[T3] Rating 11 should produce invalid-rating error"
);

// Already watched
if (watchedResult.ok) {
  const doubleWatchResult = markWatched(watchedResult.value, 8, new Date());
  console.assert(
    doubleWatchResult.ok === false &&
      doubleWatchResult.error.kind === "already-watched",
    "[T3] Watching an already-watched entry should produce already-watched error"
  );
}

// ── Test 4: aggregateStats single-pass accuracy ───────────────

const e2 = addToWatchlist(parasite);
const e3 = addToWatchlist(run);
const e4 = addToWatchlist(citizenKane);

const watchedParasite = markWatched(e2, 10, new Date("2025-05-10"));
const watchedRun = markWatched(e3, 6, new Date("2025-05-20"));

const watchlist: readonly WatchlistEntry[] = [
  watchedResult.ok ? watchedResult.value : entry1, // Inception, rating 9
  watchedParasite.ok ? watchedParasite.value : e2, // Parasite, rating 10
  watchedRun.ok ? watchedRun.value : e3,           // Run, rating 6
  e4,                                               // Citizen Kane, unwatched
];

const stats = aggregateStats(watchlist);

console.assert(stats.totalFilms === 4, `[T4] totalFilms should be 4, got ${stats.totalFilms}`);
console.assert(stats.watchedCount === 3, `[T4] watchedCount should be 3, got ${stats.watchedCount}`);
console.assert(stats.unwatchedCount === 1, `[T4] unwatchedCount should be 1, got ${stats.unwatchedCount}`);
console.assert(
  stats.averageRating !== undefined &&
    Math.abs(stats.averageRating - (9 + 10 + 6) / 3) < 0.001,
  `[T4] averageRating should be ~8.333, got ${stats.averageRating}`
);
console.assert(
  stats.watchedRuntimeMinutes === 148 + 132 + 89,
  `[T4] watchedRuntimeMinutes should be ${148 + 132 + 89}, got ${stats.watchedRuntimeMinutes}`
);
console.assert(
  stats.topRatedEntry?.title === "Parasite",
  `[T4] topRatedEntry should be Parasite, got ${stats.topRatedEntry?.title}`
);

// ── Test 5: getRecommendationTags correctness ─────────────────

// Build a "watched" entry for Citizen Kane manually for tag testing
const kaneWatchedResult = markWatched(e4, 9, new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)); // 5 days ago
if (kaneWatchedResult.ok && kaneWatchedResult.value.status === "watched") {
  const kaneEntry = kaneWatchedResult.value as WatchlistEntry & Watched;
  const tags = getRecommendationTags(kaneEntry);

  console.assert(tags.includes("must-watch"), "[T5] rating 9 → must-watch");
  console.assert(tags.includes("highly-rated"), "[T5] rating 9 → highly-rated");
  console.assert(tags.includes("recent-watch"), "[T5] watched 5 days ago → recent-watch");
  console.assert(tags.includes("classic"), "[T5] year 1941 → classic");
  console.assert(!tags.includes("quick-watch"), "[T5] 119 min → NOT quick-watch");
  console.assert(!tags.includes("new-release"), "[T5] year 1941 → NOT new-release");
}

console.log("All tests passed! 🎬");
