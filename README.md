# Typed API Cache: TTL Invalidation, Stale-While-Revalidate & Hit/Miss Reporting

**Difficulty:** Medium

## Scenario

You're building the caching layer for a typed API gateway (think Varnish or Cloudflare Cache in TypeScript). Consumers store typed responses keyed by branded cache keys, entries expire via per-entry TTLs, and a stale-while-revalidate policy lets callers decide whether to serve stale data while a background refresh runs — the compiler must enforce every entry shape, TTL brand, cache-key brand, lookup result variant, and hit/miss report field.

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

| Skill exercised | Where in the code |
|---|---|
| Branded / nominal types (`EpochMs`, `TtlMs`, `CacheKey`) | `epochMs()`, `ttlMs()`, `makeCacheKey()` constructors and all usages |
| Template literal type constraint (`\`${string}:${string}\``) | `CacheKey` type definition |
| Generic class with bounded type parameter | `TypedCache<T>` class declaration |
| Discriminated union on `status` literal | `LookupResult<T>` — "hit" / "stale" / "miss" variants |
| Generic interface (`CacheEntry<T>`, `LookupOptions<T>`) | `CacheEntry`, `LookupOptions` definitions |
| Type narrowing via discriminant field | `lookup()` return sites; test harness `if (hitResult.status === "hit")` |
| Fire-and-forget async callback (no `await`) | `lookup()` calling `options.revalidate?.(stale)` without awaiting |
| Optional parameters with defaults | `TypedCache` constructor `defaultTtl`, `store` options `ttl` / `now` |
| Aggregation & sorted slicing | `getReport()` computing `hitRate` and `topKeys` top-3 |
| Runtime validation + typed error | `makeCacheKey()` throwing `TypeError` on empty strings |

## Bonus

Extend `TypedCache` to accept a `maxSize: number` constructor option and evict the least-recently-used entry whenever a `store` call would exceed that limit.
