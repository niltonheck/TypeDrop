# Typed Notification Router: Channels, Preferences & Delivery Summary

**Difficulty:** Medium

## Scenario

You're building the notification dispatch core for a SaaS platform (think PagerDuty or Courier). Users have typed channel preferences and quiet-hour windows, incoming notifications carry priority levels and content variants, and after a dispatch run you must produce a typed delivery summary that counts successes, skips, and failures per channel.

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

| Skill | Where in `challenge.ts` |
|---|---|
| **Branded types** (`Brand<T,B>`, `unique symbol`) | `UserId`, `NotificationId`, `makeUserId`, `makeNotificationId` |
| **Discriminated unions** (narrowing on `kind` / `status` / `channel`) | `Notification`, `ChannelConfig`, `DispatchResult` |
| **Mapped types** (`[C in Channel]`) | `ChannelStats` |
| **`Record` utility type** | `skipReasons: Record<SkipReason, number>` in `DeliverySummary` |
| **Type narrowing** (exhaustive switch / if-chains on union discriminants) | `dispatchNotification` body |
| **Generics / `ReadonlyMap`** | `preferences: ReadonlyMap<UserId, UserPreferences>` parameter |
| **`satisfies` operator** (optional stretch) | Initialising `byChannel` with all four channels |
| **Priority ordering logic** | `comparePriority`, `dispatchNotification` rule #2 |
| **Wrap-around arithmetic** | `isInQuietHours` with midnight-crossing windows |
| **Aggregation with full-key initialisation** | `buildDeliverySummary` — `ChannelStats` + `Record<SkipReason,number>` |

## Bonus

Extend `dispatchNotification` to also produce "failed" results by accepting an optional `ReadonlySet<Channel>` of channels that are currently down, and reflect those failures correctly in the delivery summary.
