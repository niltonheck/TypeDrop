// ============================================================
// Typed Notification Center: Channel Routing, Preference Guards
// & Delivery Report
// ============================================================
// REQUIREMENTS
// ------------
// 1. Define a discriminated union `Notification` covering three channels:
//    "email", "sms", and "push". Each variant must carry channel-specific
//    fields (see field specs below) plus a shared `id` (branded string)
//    and `userId` (branded string).
//
// 2. Implement `buildNotification` — a generic, overloaded (or
//    conditional-typed) factory that accepts a channel and channel-specific
//    payload, stamps a unique `id`, and returns the correctly-narrowed
//    `Notification` variant. The return type must be inferred from the
//    channel argument — no manual casting.
//
// 3. Define `UserPreferences` as a mapped type over the channel union so
//    that adding a new channel automatically requires a preference entry.
//    Each entry is `{ enabled: boolean; quietHoursUTC?: [number, number] }`.
//
// 4. Implement `filterByPreferences` — given a list of `Notification[]`
//    and a `UserPreferences` object, return only the notifications whose
//    channel is `enabled: true`. Narrowing must happen without `as` or
//    type assertions.
//
// 5. Define `DeliveryStatus` as a discriminated union:
//    - `{ status: "sent"; sentAt: string }`
//    - `{ status: "failed"; reason: string; retryable: boolean }`
//    - `{ status: "suppressed"; reason: string }`
//
// 6. Define `DeliveryReport<N extends Notification>` as a generic type
//    that pairs the original notification with its `DeliveryStatus`.
//
// 7. Implement `dispatch` — accepts a single `Notification` and an async
//    `sender` callback typed per channel (see `ChannelSender` below), and
//    returns `Promise<DeliveryReport<typeof notification>>`. If the sender
//    throws, the report status must be "failed" with `retryable: true`.
//
// 8. Implement `batchDispatch` — accepts `Notification[]`, a `ChannelSender`
//    map, and a `UserPreferences` object. It must:
//    a. Suppress notifications filtered out by preferences
//       (status: "suppressed", reason: "user-preference").
//    b. Dispatch the rest concurrently via `Promise.allSettled`.
//    c. Return `DeliveryReport<Notification>[]` preserving order.
//
// ============================================================
// BRANDED TYPES
// ============================================================

declare const __brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [__brand]: B };

export type NotificationId = Brand<string, "NotificationId">;
export type UserId = Brand<string, "UserId">;

// ============================================================
// CHANNEL TYPES
// ============================================================

export type Channel = "email" | "sms" | "push";

// TODO (Requirement 1): Define per-channel payload types and the
// `Notification` discriminated union.
//
// Email fields: subject: string, body: string, toAddress: string
// SMS fields:   body: string, toPhone: string
// Push fields:  title: string, body: string, deviceToken: string,
//               badge?: number

// export type EmailNotification = ...
// export type SmsNotification   = ...
// export type PushNotification  = ...
// export type Notification      = ...

// ============================================================
// CHANNEL SENDER
// ============================================================

// TODO (Requirement 2 / 7): Define `ChannelSender` — a mapped type
// over `Channel` where each key holds an async function that accepts
// the matching `Notification` variant and returns `void`.
//
// Hint: Use a mapped type + conditional type (or Extract) to relate
// each channel key to the correct Notification variant.

// export type ChannelSender = { ... }

// ============================================================
// USER PREFERENCES
// ============================================================

// TODO (Requirement 3): Define `UserPreferences` as a mapped type
// over `Channel`.

// export type UserPreferences = { ... }

// ============================================================
// DELIVERY STATUS & REPORT
// ============================================================

// TODO (Requirement 5): Define `DeliveryStatus`.
// export type DeliveryStatus = ...

// TODO (Requirement 6): Define `DeliveryReport<N>`.
// export type DeliveryReport<N extends Notification> = ...

// ============================================================
// FACTORY
// ============================================================

// TODO (Requirement 2): Implement `buildNotification`.
// The function must accept a `channel` and a payload object that
// contains all channel-specific fields (excluding `id` and `userId`
// — those are injected by the factory).
//
// Overloads or a generic conditional return type are both acceptable.
// The caller should NOT need to annotate the return type.

// export function buildNotification(...): ... { ... }

// ============================================================
// PREFERENCE FILTER
// ============================================================

// TODO (Requirement 4): Implement `filterByPreferences`.
export declare function filterByPreferences(
  notifications: Notification[],
  prefs: UserPreferences
): Notification[];

// ============================================================
// DISPATCH
// ============================================================

// TODO (Requirement 7): Implement `dispatch`.
export declare function dispatch<N extends Notification>(
  notification: N,
  senders: ChannelSender
): Promise<DeliveryReport<N>>;

// ============================================================
// BATCH DISPATCH
// ============================================================

// TODO (Requirement 8): Implement `batchDispatch`.
export declare function batchDispatch(
  notifications: Notification[],
  senders: ChannelSender,
  prefs: UserPreferences
): Promise<DeliveryReport<Notification>[]>;
