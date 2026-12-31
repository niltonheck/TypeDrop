// ============================================================
// Typed Notification Router: Channels, Preferences & Delivery Summary
// ============================================================
// Difficulty: Medium
// Topics: discriminated unions, branded types, mapped types,
//         utility types, conditional types, type narrowing,
//         generics, satisfies
// ============================================================

// ------------------------------------------------------------------
// 1. BRANDED TYPES
// ------------------------------------------------------------------

/** Opaque brand helper — do NOT use `as` or `any` to construct these. */
declare const __brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [__brand]: B };

/** A validated user ID */
export type UserId = Brand<string, "UserId">;

/** A validated notification ID */
export type NotificationId = Brand<string, "NotificationId">;

/**
 * TODO: Implement two constructor functions that return branded types.
 *
 * Requirements:
 *   - `makeUserId(raw: string): UserId`
 *       • Must throw if `raw` is empty or contains whitespace only.
 *   - `makeNotificationId(raw: string): NotificationId`
 *       • Must throw if `raw` is empty or contains whitespace only.
 */
export function makeUserId(raw: string): UserId {
  // TODO
  throw new Error("Not implemented");
}

export function makeNotificationId(raw: string): NotificationId {
  // TODO
  throw new Error("Not implemented");
}

// ------------------------------------------------------------------
// 2. CHANNEL DEFINITIONS (discriminated union)
// ------------------------------------------------------------------

export type Channel = "email" | "sms" | "push" | "slack";

/** Per-channel configuration carried by a user preference */
export type ChannelConfig =
  | { channel: "email"; address: string }
  | { channel: "sms"; phoneNumber: string }
  | { channel: "push"; deviceToken: string }
  | { channel: "slack"; webhookUrl: string };

// ------------------------------------------------------------------
// 3. QUIET HOURS
// ------------------------------------------------------------------

/**
 * A 24-h time window during which non-critical notifications are suppressed.
 * `start` and `end` are hours in [0, 23].
 * Example: { start: 22, end: 7 } means 10 PM → 7 AM (wraps midnight).
 */
export interface QuietHours {
  start: number; // 0–23
  end: number;   // 0–23
}

// ------------------------------------------------------------------
// 4. USER PREFERENCES
// ------------------------------------------------------------------

/** Priority levels for notifications */
export type Priority = "low" | "normal" | "critical";

/**
 * Per-user preferences.
 * `enabledChannels` lists which channels the user has opted into.
 * `quietHours` is optional; if present it applies to "low" and "normal" priority.
 * `minPriority` — the user will not receive notifications below this priority.
 */
export interface UserPreferences {
  userId: UserId;
  enabledChannels: ChannelConfig[];
  quietHours?: QuietHours;
  minPriority: Priority;
}

// ------------------------------------------------------------------
// 5. NOTIFICATION PAYLOAD (discriminated union by kind)
// ------------------------------------------------------------------

/** A plain-text notification */
export interface TextNotification {
  kind: "text";
  id: NotificationId;
  recipientId: UserId;
  priority: Priority;
  subject: string;
  body: string;
}

/** A notification that includes an action button */
export interface ActionNotification {
  kind: "action";
  id: NotificationId;
  recipientId: UserId;
  priority: Priority;
  subject: string;
  body: string;
  actionLabel: string;
  actionUrl: string;
}

/** An alert notification with a severity badge */
export interface AlertNotification {
  kind: "alert";
  id: NotificationId;
  recipientId: UserId;
  priority: Priority;
  subject: string;
  body: string;
  severity: "info" | "warning" | "error";
}

export type Notification = TextNotification | ActionNotification | AlertNotification;

// ------------------------------------------------------------------
// 6. DISPATCH RESULT (discriminated union)
// ------------------------------------------------------------------

export type DispatchResult =
  | { status: "sent";    notificationId: NotificationId; channel: Channel }
  | { status: "skipped"; notificationId: NotificationId; channel: Channel; reason: SkipReason }
  | { status: "failed";  notificationId: NotificationId; channel: Channel; error: string };

export type SkipReason =
  | "channel_not_enabled"
  | "below_min_priority"
  | "quiet_hours"
  | "no_preferences_found";

// ------------------------------------------------------------------
// 7. PRIORITY ORDERING HELPER
// ------------------------------------------------------------------

/**
 * TODO: Implement `comparePriority`.
 *
 * Requirements:
 *   - Returns a negative number if `a` is lower priority than `b`.
 *   - Returns 0 if equal.
 *   - Returns a positive number if `a` is higher priority than `b`.
 *   - Priority order (ascending): low < normal < critical
 */
export function comparePriority(a: Priority, b: Priority): number {
  // TODO
  throw new Error("Not implemented");
}

// ------------------------------------------------------------------
// 8. QUIET-HOURS CHECK
// ------------------------------------------------------------------

/**
 * TODO: Implement `isInQuietHours`.
 *
 * Requirements:
 *   - Returns `true` if `currentHour` falls within the quiet window.
 *   - Handles wrap-around midnight correctly.
 *     e.g. { start: 22, end: 7 } → hours 22, 23, 0, 1 … 6 are quiet.
 *   - `currentHour` is an integer in [0, 23].
 */
export function isInQuietHours(window: QuietHours, currentHour: number): boolean {
  // TODO
  throw new Error("Not implemented");
}

// ------------------------------------------------------------------
// 9. DISPATCH FUNCTION
// ------------------------------------------------------------------

/**
 * TODO: Implement `dispatchNotification`.
 *
 * Given a single `notification` and a map of all user preferences,
 * attempt to dispatch the notification on every channel in the
 * recipient's `enabledChannels`.
 *
 * Requirements (in this order per channel):
 *   1. If no preferences are found for `recipientId`, return a single
 *      `DispatchResult` with status "skipped" and reason "no_preferences_found"
 *      for channel "email" (use "email" as the placeholder channel).
 *   2. Skip channels where the notification's priority is below the user's
 *      `minPriority` (reason: "below_min_priority").
 *   3. Skip if the notification's priority is NOT "critical" AND the current
 *      hour falls inside the user's `quietHours` window (reason: "quiet_hours").
 *   4. Otherwise mark as "sent".
 *
 * Note: `channel_not_enabled` is intentionally NOT produced here — the function
 * only iterates over the user's already-enabled channels.
 *
 * @param notification   The notification to dispatch.
 * @param preferences    Map of UserId → UserPreferences.
 * @param currentHour    Current hour of day [0–23], injected for testability.
 * @returns              An array of DispatchResult (one per enabled channel,
 *                       or a single skipped result if user not found).
 */
export function dispatchNotification(
  notification: Notification,
  preferences: ReadonlyMap<UserId, UserPreferences>,
  currentHour: number
): DispatchResult[] {
  // TODO
  throw new Error("Not implemented");
}

// ------------------------------------------------------------------
// 10. DELIVERY SUMMARY
// ------------------------------------------------------------------

/**
 * Per-channel breakdown inside the summary.
 * Uses a mapped type over Channel to guarantee all channels are present.
 */
export type ChannelStats = {
  [C in Channel]: {
    sent: number;
    skipped: number;
    failed: number;
  };
};

export interface DeliverySummary {
  totalDispatched: number;        // total notifications processed
  totalSent: number;
  totalSkipped: number;
  totalFailed: number;
  byChannel: ChannelStats;
  skipReasons: Record<SkipReason, number>;
}

/**
 * TODO: Implement `buildDeliverySummary`.
 *
 * Requirements:
 *   - Aggregate all `DispatchResult` items into a `DeliverySummary`.
 *   - `totalDispatched` = number of unique NotificationIds seen across results.
 *   - `byChannel` must include all four channels; initialise missing ones to 0.
 *   - `skipReasons` must include all four SkipReason keys; initialise missing to 0.
 *   - `totalSent` / `totalSkipped` / `totalFailed` are raw result-row counts
 *     (not unique notification counts).
 */
export function buildDeliverySummary(results: DispatchResult[]): DeliverySummary {
  // TODO
  throw new Error("Not implemented");
}

// ------------------------------------------------------------------
// 11. ROUTER (ties everything together)
// ------------------------------------------------------------------

/**
 * TODO: Implement `runNotificationRouter`.
 *
 * Requirements:
 *   - Accept an array of notifications and a map of preferences.
 *   - Dispatch each notification via `dispatchNotification`.
 *   - Collect ALL results and pass them to `buildDeliverySummary`.
 *   - Return `{ results, summary }`.
 *
 * @param notifications  Array of notifications to route.
 * @param preferences    Map of UserId → UserPreferences.
 * @param currentHour    Injected current hour [0–23].
 */
export function runNotificationRouter(
  notifications: Notification[],
  preferences: ReadonlyMap<UserId, UserPreferences>,
  currentHour: number
): { results: DispatchResult[]; summary: DeliverySummary } {
  // TODO
  throw new Error("Not implemented");
}
