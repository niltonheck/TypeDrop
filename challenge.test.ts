// ============================================================
// challenge.test.ts — run with: npx ts-node challenge.test.ts
// ============================================================
import {
  makeUserId,
  makeNotificationId,
  comparePriority,
  isInQuietHours,
  dispatchNotification,
  buildDeliverySummary,
  runNotificationRouter,
  UserPreferences,
  Notification,
  UserId,
} from "./challenge";

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------
let passed = 0;
let failed = 0;

function assert(label: string, condition: boolean): void {
  if (condition) {
    console.log(`  ✅ PASS — ${label}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL — ${label}`);
    failed++;
  }
}

function assertThrows(label: string, fn: () => unknown): void {
  try {
    fn();
    console.error(`  ❌ FAIL — ${label} (expected throw)`);
    failed++;
  } catch {
    console.log(`  ✅ PASS — ${label}`);
    passed++;
  }
}

// ------------------------------------------------------------------
// Mock data
// ------------------------------------------------------------------
const uid1 = makeUserId("user-001");
const uid2 = makeUserId("user-002");
const uid3 = makeUserId("user-003"); // no preferences registered

const nid1 = makeNotificationId("notif-001");
const nid2 = makeNotificationId("notif-002");
const nid3 = makeNotificationId("notif-003");
const nid4 = makeNotificationId("notif-004");

const prefs: Map<UserId, UserPreferences> = new Map([
  [
    uid1,
    {
      userId: uid1,
      enabledChannels: [
        { channel: "email", address: "alice@example.com" },
        { channel: "push", deviceToken: "tok-abc" },
      ],
      quietHours: { start: 22, end: 7 },
      minPriority: "normal",
    },
  ],
  [
    uid2,
    {
      userId: uid2,
      enabledChannels: [
        { channel: "sms", phoneNumber: "+15550001234" },
        { channel: "slack", webhookUrl: "https://hooks.slack.com/xxx" },
      ],
      // no quietHours
      minPriority: "low",
    },
  ],
]);

const notifications: Notification[] = [
  // nid1 — normal priority to uid1, dispatched at hour 10 (not quiet)
  {
    kind: "text",
    id: nid1,
    recipientId: uid1,
    priority: "normal",
    subject: "Welcome",
    body: "Hello Alice",
  },
  // nid2 — low priority to uid1, dispatched at hour 23 (quiet!) → should be skipped
  {
    kind: "action",
    id: nid2,
    recipientId: uid1,
    priority: "low",
    subject: "Tip of the day",
    body: "Did you know…",
    actionLabel: "Learn more",
    actionUrl: "https://example.com/tip",
  },
  // nid3 — critical to uid1, dispatched at hour 23 (quiet, but critical overrides) → sent
  {
    kind: "alert",
    id: nid3,
    recipientId: uid1,
    priority: "critical",
    subject: "System alert",
    body: "CPU at 100%",
    severity: "error",
  },
  // nid4 — normal to uid3 (no preferences) → skipped / no_preferences_found
  {
    kind: "text",
    id: nid4,
    recipientId: uid3,
    priority: "normal",
    subject: "Hey",
    body: "Anyone home?",
  },
];

// ------------------------------------------------------------------
// TEST SUITE 1 — Branded constructors
// ------------------------------------------------------------------
console.log("\n── Branded Constructors ──");
assertThrows("makeUserId throws on empty string", () => makeUserId(""));
assertThrows("makeUserId throws on whitespace", () => makeUserId("   "));
assertThrows("makeNotificationId throws on empty string", () => makeNotificationId(""));
assert("makeUserId returns the raw string value", (makeUserId("u-1") as string) === "u-1");
assert(
  "makeNotificationId returns the raw string value",
  (makeNotificationId("n-1") as string) === "n-1"
);

// ------------------------------------------------------------------
// TEST SUITE 2 — comparePriority
// ------------------------------------------------------------------
console.log("\n── comparePriority ──");
assert("low < normal  → negative", comparePriority("low", "normal") < 0);
assert("normal < critical → negative", comparePriority("normal", "critical") < 0);
assert("critical > low → positive", comparePriority("critical", "low") > 0);
assert("normal === normal → 0", comparePriority("normal", "normal") === 0);

// ------------------------------------------------------------------
// TEST SUITE 3 — isInQuietHours
// ------------------------------------------------------------------
console.log("\n── isInQuietHours ──");
const nightWindow = { start: 22, end: 7 };
assert("hour 23 is quiet (22–7 wrap)", isInQuietHours(nightWindow, 23) === true);
assert("hour 0 is quiet  (22–7 wrap)", isInQuietHours(nightWindow, 0) === true);
assert("hour 6 is quiet  (22–7 wrap)", isInQuietHours(nightWindow, 6) === true);
assert("hour 7 is NOT quiet (end is exclusive)", isInQuietHours(nightWindow, 7) === false);
assert("hour 10 is NOT quiet", isInQuietHours(nightWindow, 10) === false);
assert("hour 22 is quiet (start inclusive)", isInQuietHours(nightWindow, 22) === true);
// non-wrapping window: 9–17
const dayWindow = { start: 9, end: 17 };
assert("hour 12 is quiet  (9–17)", isInQuietHours(dayWindow, 12) === true);
assert("hour 8 is NOT quiet (9–17)", isInQuietHours(dayWindow, 8) === false);
assert("hour 17 is NOT quiet (end exclusive, 9–17)", isInQuietHours(dayWindow, 17) === false);

// ------------------------------------------------------------------
// TEST SUITE 4 — dispatchNotification
// ------------------------------------------------------------------
console.log("\n── dispatchNotification ──");

// nid1 at hour 10 — uid1 has email + push, priority normal >= normal, not quiet
const r1 = dispatchNotification(notifications[0], prefs, 10);
assert("nid1: two results (email + push)", r1.length === 2);
assert("nid1: both sent", r1.every((r) => r.status === "sent"));
assert("nid1: channels are email and push", r1.some(r => r.channel === "email") && r1.some(r => r.channel === "push"));

// nid2 at hour 23 — low priority, uid1 quiet 22–7
// Also low < normal (minPriority), so skipped for below_min_priority (checked first)
const r2 = dispatchNotification(notifications[1], prefs, 23);
assert("nid2: two results (email + push)", r2.length === 2);
assert(
  "nid2: all skipped",
  r2.every((r) => r.status === "skipped")
);
assert(
  "nid2: skipped reason is below_min_priority",
  r2.every((r) => r.status === "skipped" && r.reason === "below_min_priority")
);

// nid3 at hour 23 — critical overrides quiet hours
const r3 = dispatchNotification(notifications[2], prefs, 23);
assert("nid3: two results", r3.length === 2);
assert("nid3: all sent (critical ignores quiet)", r3.every((r) => r.status === "sent"));

// nid4 — no preferences for uid3
const r4 = dispatchNotification(notifications[3], prefs, 10);
assert("nid4: single result", r4.length === 1);
assert(
  "nid4: skipped / no_preferences_found",
  r4[0].status === "skipped" && r4[0].reason === "no_preferences_found"
);

// ------------------------------------------------------------------
// TEST SUITE 5 — runNotificationRouter + buildDeliverySummary
// ------------------------------------------------------------------
console.log("\n── runNotificationRouter & buildDeliverySummary ──");

// Use hour 10 so only nid2 (low < normal minPriority) is skipped
const { results, summary } = runNotificationRouter(notifications, prefs, 10);

// nid1 → 2 sent (email, push)
// nid2 → 2 skipped below_min_priority (email, push)
// nid3 → 2 sent (email, push)
// nid4 → 1 skipped no_preferences_found (email placeholder)
// Total result rows = 7
assert("summary: totalDispatched = 4 unique notifications", summary.totalDispatched === 4);
assert("summary: totalSent = 4", summary.totalSent === 4);
assert("summary: totalSkipped = 3", summary.totalSkipped === 3);
assert("summary: totalFailed = 0", summary.totalFailed === 0);
assert(
  "summary: byChannel.email.sent = 2",
  summary.byChannel.email.sent === 2
);
assert(
  "summary: byChannel.push.sent = 2",
  summary.byChannel.push.sent === 2
);
assert(
  "summary: byChannel.email.skipped >= 1",
  summary.byChannel.email.skipped >= 1
);
assert(
  "summary: skipReasons.below_min_priority = 2",
  summary.skipReasons.below_min_priority === 2
);
assert(
  "summary: skipReasons.no_preferences_found = 1",
  summary.skipReasons.no_preferences_found === 1
);
assert(
  "summary: all four channels present in byChannel",
  ["email", "sms", "push", "slack"].every((c) => c in summary.byChannel)
);
assert(
  "summary: all four skipReasons keys present",
  (["channel_not_enabled", "below_min_priority", "quiet_hours", "no_preferences_found"] as const).every(
    (k) => k in summary.skipReasons
  )
);

// ------------------------------------------------------------------
// Final tally
// ------------------------------------------------------------------
console.log(`\n${"─".repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed out of ${passed + failed} assertions.`);
if (failed > 0) process.exit(1);
