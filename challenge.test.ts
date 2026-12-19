// challenge.test.ts
import {
  toKg, toReps, toVolume,
  setVolume,
  detectPR,
  buildPRStore,
  getWeekStart,
  summariseWeek,
  type WorkoutSet,
  type WorkoutSession,
  type PRStore,
} from "./challenge";

// ── helpers ──────────────────────────────────────────────────
function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    process.exitCode = 1;
  } else {
    console.log(`✅ PASS: ${message}`);
  }
}

// ── mock data ────────────────────────────────────────────────
const squat = { kind: "barbell" as const, name: "Back Squat", barWeight: toKg(20) };
const pushup = { kind: "bodyweight" as const, name: "Push-up" };
const legPress = { kind: "machine" as const, name: "Leg Press", stackWeight: toKg(80) };

const mon = new Date("2026-12-14T09:00:00"); // Monday
const tue = new Date("2026-12-15T10:00:00"); // Tuesday
const nextMon = new Date("2026-12-21T09:00:00"); // next Monday

const set1: WorkoutSet = {
  exercise:  squat,
  reps:      toReps(5),
  weight:    toKg(100),
  timestamp: mon,
};

const set2: WorkoutSet = {
  exercise:  squat,
  reps:      toReps(5),
  weight:    toKg(105), // heavier → new PR
  timestamp: tue,
};

const set3: WorkoutSet = {
  exercise:  pushup,
  reps:      toReps(20),
  weight:    toKg(0),
  timestamp: tue,
};

const set4: WorkoutSet = {
  exercise:  legPress,
  reps:      toReps(10),
  weight:    toKg(120),
  timestamp: tue,
};

const sessionMon: WorkoutSession = {
  id:   "s1",
  date: mon,
  sets: [set1],
};

const sessionTue: WorkoutSession = {
  id:   "s2",
  date: tue,
  sets: [set2, set3, set4],
};

// ── Test 1: Brand helpers ─────────────────────────────────────
assert(toKg(60) === 60, "toKg returns correct numeric value");
let threw = false;
try { toKg(-1); } catch { threw = true; }
assert(threw, "toKg throws on negative input");

// ── Test 2: setVolume ─────────────────────────────────────────
const vol = setVolume(set1); // 100 kg × 5 reps = 500
assert(vol === 500, `setVolume(set1) = 500, got ${vol}`);

// ── Test 3: detectPR — first occurrence is always a PR ───────
const emptyStore: PRStore = {};
const pr1 = detectPR(set1, emptyStore);
assert(pr1 !== null, "detectPR returns a PR when store is empty");
assert(pr1?.exerciseName === "Back Squat", "PR exerciseName is 'Back Squat'");
assert(pr1?.weight === 100, "PR weight is 100");

// ── Test 4: detectPR — heavier weight beats existing record ──
const storeWithSquat: PRStore = {
  "Back Squat": { weight: toKg(100), reps: toReps(5) },
};
const pr2 = detectPR(set2, storeWithSquat); // set2 = 105 kg
assert(pr2 !== null, "detectPR detects heavier weight as new PR");
assert(pr2?.weight === 105, `PR weight should be 105, got ${pr2?.weight}`);

// ── Test 5: detectPR — same weight, same reps → NOT a PR ─────
const sameSet: WorkoutSet = { ...set1 }; // 100 kg × 5 reps
const pr3 = detectPR(sameSet, storeWithSquat);
assert(pr3 === null, "detectPR returns null when weight and reps match existing PR");

// ── Test 6: buildPRStore ──────────────────────────────────────
const store = buildPRStore([sessionMon, sessionTue]);
assert(store["Back Squat"]?.weight === 105, `buildPRStore: Back Squat best = 105 kg, got ${store["Back Squat"]?.weight}`);
assert(store["Push-up"]?.reps === 20, `buildPRStore: Push-up best = 20 reps, got ${store["Push-up"]?.reps}`);

// ── Test 7: getWeekStart ──────────────────────────────────────
const weekStart = getWeekStart(tue); // Tuesday 2026-12-15 → Monday 2026-12-14
assert(weekStart.getDay() === 1, `getWeekStart returns Monday, got day ${weekStart.getDay()}`);
assert(weekStart.getHours() === 0 && weekStart.getMinutes() === 0, "getWeekStart returns midnight");
assert(weekStart.getDate() === 14, `getWeekStart date = 14, got ${weekStart.getDate()}`);

// Sunday edge case: 2026-12-20 (Sunday) should map to Mon 2026-12-14
const sunday = new Date("2026-12-20T18:00:00");
const sunWeekStart = getWeekStart(sunday);
assert(sunWeekStart.getDate() === 14, `Sunday maps to Mon the 14th, got ${sunWeekStart.getDate()}`);

// ── Test 8: summariseWeek ─────────────────────────────────────
// priorPRStore has the Monday squat result already
const priorStore: PRStore = {
  "Back Squat": { weight: toKg(100), reps: toReps(5) },
};
// Only Tuesday's session is "this week" for the purpose of new PRs vs prior
const summary = summariseWeek([sessionMon, sessionTue], priorStore);

// totalVolume: set1=500, set2=525, set3=0, set4=1200 → 2225
assert(summary.totalVolume === 2225, `totalVolume = 2225, got ${summary.totalVolume}`);
assert(summary.sessionCount === 2, `sessionCount = 2, got ${summary.sessionCount}`);
assert(summary.weekStart.getDay() === 1, "weekStart is a Monday");

// newPRs: Back Squat 105 kg (beats prior 100), Push-up (new), Leg Press (new)
// Back Squat 100 kg from sessionMon is NOT new (same as priorStore)
const prNames = summary.newPRs.map(p => p.exerciseName).sort();
assert(
  prNames.includes("Back Squat") && prNames.includes("Push-up") && prNames.includes("Leg Press"),
  `newPRs includes Back Squat, Push-up, Leg Press — got [${prNames.join(", ")}]`
);
assert(
  summary.newPRs.filter(p => p.exerciseName === "Back Squat").length === 1,
  "Back Squat appears exactly once in newPRs"
);
