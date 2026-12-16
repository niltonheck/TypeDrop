# Typed Notification Center: Channel Routing, Preference Guards & Delivery Report

**Difficulty:** Medium

## Scenario

You're building the dispatch core for a multi-channel notification service (think SendGrid + Twilio + push notifications in one). Engineers define typed notification payloads per channel, a preference engine filters them against per-user opt-in settings, and every dispatch attempt produces a typed delivery report — the compiler must enforce every channel variant, payload shape, preference rule, and report entry.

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


| Skill Exercised | Where in Code |
|---|---|
| Discriminated union (`channel` discriminant) | `Notification` type, `EmailNotification \| SmsNotification \| PushNotification` |
| Branded / nominal types | `NotificationId`, `UserId` via `Brand<T, B>` |
| Mapped type over a union | `UserPreferences` mapped over `Channel`; `ChannelSender` mapped over `Channel` |
| Conditional / Extract types | `ChannelSender` values relate each key to the matching `Notification` variant |
| Generic type parameter constraint | `DeliveryReport<N extends Notification>`, `dispatch<N extends Notification>` |
| Function overloads or conditional return types | `buildNotification` returns narrowed variant based on `channel` argument |
| Type narrowing without assertions | `filterByPreferences` guards on `prefs[n.channel].enabled` |
| `Promise.allSettled` concurrency | `batchDispatch` dispatches concurrently and collects all outcomes |
| Discriminated union exhaustion | `DeliveryStatus` three-way union consumed via `status` discriminant in test |
| `strict: true` compliance | No `any`, no `as`, no non-null assertions anywhere in stubs |


## Bonus

Extend `UserPreferences` with `quietHoursUTC` support: suppress a notification whose current UTC hour falls within the `[start, end]` range, and add a corresponding test assertion.
