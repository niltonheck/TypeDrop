// challenge.test.ts
import {
  buildNotification,
  filterByPreferences,
  dispatch,
  batchDispatch,
  type Channel,
  type UserPreferences,
  type ChannelSender,
  type DeliveryReport,
  type Notification,
  type UserId,
} from "./challenge";

// ── Helpers ────────────────────────────────────────────────
const uid = "user-42" as UserId;

// ── Mock data ──────────────────────────────────────────────
const emailNote = buildNotification("email", {
  userId: uid,
  subject: "Welcome!",
  body: "Thanks for signing up.",
  toAddress: "alice@example.com",
});

const smsNote = buildNotification("sms", {
  userId: uid,
  body: "Your OTP is 9981.",
  toPhone: "+15550001234",
});

const pushNote = buildNotification("push", {
  userId: uid,
  title: "New message",
  body: "Bob sent you a message.",
  deviceToken: "tok_abc123",
  badge: 3,
});

// ── 1. buildNotification produces correct channel discriminant ─
console.assert(
  emailNote.channel === "email",
  "FAIL: emailNote.channel should be 'email'"
);
console.assert(
  smsNote.channel === "sms",
  "FAIL: smsNote.channel should be 'sms'"
);
console.assert(
  pushNote.channel === "push",
  "FAIL: pushNote.channel should be 'push'"
);

// ── 2. Each notification has a unique branded id ───────────
console.assert(
  typeof emailNote.id === "string" && emailNote.id.length > 0,
  "FAIL: emailNote.id should be a non-empty string"
);
console.assert(
  emailNote.id !== smsNote.id,
  "FAIL: notification ids should be unique"
);

// ── 3. filterByPreferences suppresses disabled channels ────
const prefs: UserPreferences = {
  email: { enabled: true },
  sms: { enabled: false },
  push: { enabled: true },
};

const allowed = filterByPreferences([emailNote, smsNote, pushNote], prefs);
console.assert(
  allowed.length === 2,
  `FAIL: filterByPreferences should return 2 notifications, got ${allowed.length}`
);
console.assert(
  allowed.every((n) => n.channel !== "sms"),
  "FAIL: sms notification should be suppressed by preferences"
);

// ── 4. dispatch returns a DeliveryReport with status "sent" ─
const mockSenders: ChannelSender = {
  email: async (_n) => { /* no-op */ },
  sms:   async (_n) => { /* no-op */ },
  push:  async (_n) => { /* no-op */ },
};

(async () => {
  const report: DeliveryReport<typeof emailNote> = await dispatch(emailNote, mockSenders);
  console.assert(
    report.status === "sent",
    `FAIL: dispatch should produce status 'sent', got '${report.status}'`
  );
  console.assert(
    report.notification.channel === "email",
    "FAIL: report.notification should be the original email notification"
  );

  // ── 5. dispatch captures failures ──────────────────────────
  const failingSenders: ChannelSender = {
    email: async (_n) => { throw new Error("SMTP timeout"); },
    sms:   async (_n) => { /* no-op */ },
    push:  async (_n) => { /* no-op */ },
  };

  const failReport = await dispatch(emailNote, failingSenders);
  console.assert(
    failReport.status === "failed",
    `FAIL: dispatch should produce status 'failed' on throw, got '${failReport.status}'`
  );
  if (failReport.status === "failed") {
    console.assert(
      failReport.retryable === true,
      "FAIL: failed dispatch should be retryable"
    );
  }

  // ── 6. batchDispatch suppresses + dispatches correctly ─────
  const allNotes: Notification[] = [emailNote, smsNote, pushNote];
  const reports = await batchDispatch(allNotes, mockSenders, prefs);

  console.assert(
    reports.length === 3,
    `FAIL: batchDispatch should return a report for every input notification, got ${reports.length}`
  );

  const smsReport = reports[1]; // sms was at index 1
  console.assert(
    smsReport.status === "suppressed",
    `FAIL: sms report should be 'suppressed', got '${smsReport.status}'`
  );
  if (smsReport.status === "suppressed") {
    console.assert(
      smsReport.reason === "user-preference",
      "FAIL: suppressed reason should be 'user-preference'"
    );
  }

  console.log("All assertions passed ✅");
})();
