# Typed Movie Night: Watchlist Curation, Rating Aggregation & Recommendation Tags

**Difficulty:** Easy

## Scenario

You're building the core logic for a personal movie-tracking app. Users maintain a typed watchlist of films, log their ratings after watching, and the app surfaces aggregated stats plus auto-generated recommendation tags — the compiler must enforce every film shape, watch status, rating range, and tag variant.

## How to solve

1. Open `challenge.ts`
2. Implement the types and functions marked with `TODO`
3. Verify your solution using one of the methods below

### In CodeSandbox (recommended)

1. Click the **Open Devtool** icon in the top-right corner (or press `Ctrl + \``)
2. In the Devtools panel, click **Type Check + Run Tests** to validate your solution
3. For `console.log` output and assertion results, open your **browser DevTools** (`F12` > Console tab)

### Locally

```bash
npm install
npm test    # runs tsc --noEmit && tsx challenge.test.ts
```

## Evaluation Checklist

| Skill | Where in code |
|---|---|
| Branded primitive type (`Rating`) | `type Rating`, `makeRating()` |
| Discriminated union narrowing | `WatchStatus`, `markWatched`, `aggregateStats`, `getRecommendationTags` |
| Intersection types | `WatchlistEntry = Film & WatchStatus`, `topRatedEntry: WatchlistEntry & Watched`, `getRecommendationTags` parameter |
| Tuple type with rest (non-empty array) | `genres: readonly [Genre, ...Genre[]]` on `Film` |
| Generic `Result<T, E>` type | `Result`, return type of `markWatched` |
| Union literal types | `Genre`, `WatchlistError`, `RecommendationTag` |
| `readonly` / immutability discipline | All types use `readonly`; `markWatched` returns new object |
| Single-pass aggregation | `aggregateStats` must loop once |
| Type narrowing via `status` discriminant | Inside `aggregateStats` and `getRecommendationTags` |
| `satisfies` / `const` correctness (optional stretch) | Mock data in test harness typed as `Film` |

## Bonus

Extend `aggregateStats` to also return a `genreBreakdown: Record<Genre, number>` counting how many *watched* films belong to each genre (a film with two genres increments both counters).
