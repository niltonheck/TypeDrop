// ============================================================
// challenge.test.ts — run with: npx ts-node challenge.test.ts
// ============================================================
import {
  toFlagKey, toUserId, toPercentage,
  createAuditLog, bucket, matchRule, evaluateFlag, evaluateAll, aggregateStats,
  type UserContext, type FeatureFlag, type FlagRegistry, type EvaluationMap,
} from "./challenge";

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

// ------------------------------------------------------------------
// Fixtures
// ------------------------------------------------------------------
const FLAG_BETA   = toFlagKey("beta-feature");
const FLAG_DARK   = toFlagKey("dark-mode");
const FLAG_OFF    = toFlagKey("legacy-off");

const USER_ALICE  = toUserId("alice");
const USER_BOB    = toUserId("bob");
const USER_CAROL  = toUserId("carol");

const ctxAlice: UserContext = {
  id: USER_ALICE,
  attributes: { plan: "pro", country: "US", betaTester: true },
};
const ctxBob: UserContext = {
  id: USER_BOB,
  attributes: { plan: "free", country: "DE", betaTester: false },
};
const ctxCarol: UserContext = {
  id: USER_CAROL,
  attributes: { plan: "pro", country: "FR" },
};

const betaFlag: FeatureFlag = {
  key: FLAG_BETA,
  enabled: true,
  rules: [
    { kind: "user_id_override", userIds: [USER_ALICE] },
    { kind: "attribute_match",  attribute: "plan", values: ["pro"] },
    { kind: "default",          serve: false },
  ],
};

const darkModeFlag: FeatureFlag = {
  key: FLAG_DARK,
  enabled: true,
  rules: [
    { kind: "percentage_rollout", threshold: toPercentage(50) },
    { kind: "default",            serve: false },
  ],
};

const legacyFlag: FeatureFlag = {
  key: FLAG_OFF,
  enabled: false,
  rules: [],
};

const registry: FlagRegistry = new Map([
  [FLAG_BETA, betaFlag],
  [FLAG_DARK, darkModeFlag],
  [FLAG_OFF,  legacyFlag],
]);

// ------------------------------------------------------------------
// Suite 1 — Brand constructors
// ------------------------------------------------------------------
console.log("\n── Suite 1: Brand constructors ──");

assert("toFlagKey round-trips string", toFlagKey("my-flag") === "my-flag");
assert("toUserId round-trips string",  toUserId("u-001")    === "u-001");
assert("toPercentage(0) valid",        toPercentage(0)      === 0);
assert("toPercentage(100) valid",      toPercentage(100)    === 100);

let threw = false;
try { toPercentage(-1); } catch { threw = true; }
assert("toPercentage(-1) throws", threw);

threw = false;
try { toPercentage(101); } catch { threw = true; }
assert("toPercentage(101) throws", threw);

// ------------------------------------------------------------------
// Suite 2 — bucket() determinism & range
// ------------------------------------------------------------------
console.log("\n── Suite 2: bucket() ──");

const bAlice = bucket(USER_ALICE);
assert("bucket(alice) is in [0,100)",  bAlice >= 0 && bAlice < 100);
assert("bucket(alice) is stable",      bucket(USER_ALICE) === bAlice);
assert("bucket(alice) !== bucket(bob) (likely)", bucket(USER_ALICE) !== bucket(USER_BOB));

// ------------------------------------------------------------------
// Suite 3 — matchRule
// ------------------------------------------------------------------
console.log("\n── Suite 3: matchRule ──");

assert("user_id_override matches alice",
  matchRule({ kind: "user_id_override", userIds: [USER_ALICE] }, ctxAlice));

assert("user_id_override does NOT match bob",
  !matchRule({ kind: "user_id_override", userIds: [USER_ALICE] }, ctxBob));

assert("attribute_match matches alice (plan=pro)",
  matchRule({ kind: "attribute_match", attribute: "plan", values: ["pro"] }, ctxAlice));

assert("attribute_match does NOT match bob (plan=free vs pro)",
  !matchRule({ kind: "attribute_match", attribute: "plan", values: ["pro"] }, ctxBob));

assert("attribute_match missing attribute → false",
  !matchRule({ kind: "attribute_match", attribute: "nonexistent", values: ["x"] }, ctxAlice));

assert("default serve:true always matches",
  matchRule({ kind: "default", serve: true }, ctxBob));

assert("default serve:false still matches (returns false)",
  !matchRule({ kind: "default", serve: false }, ctxBob));

// ------------------------------------------------------------------
// Suite 4 — evaluateFlag
// ------------------------------------------------------------------
console.log("\n── Suite 4: evaluateFlag ──");

const resAliceBeta = evaluateFlag(betaFlag, ctxAlice);
assert("alice gets beta via user_id_override",
  resAliceBeta.value === true && resAliceBeta.reason.kind === "rule_match");

const resBobBeta = evaluateFlag(betaFlag, ctxBob);
assert("bob (free plan) is excluded from beta",
  resBobBeta.value === false && resBobBeta.reason.kind === "rule_match");

const resCarolBeta = evaluateFlag(betaFlag, ctxCarol);
assert("carol (pro plan) gets beta via attribute_match",
  resCarolBeta.value === true && resCarolBeta.reason.kind === "rule_match");

const resLegacy = evaluateFlag(legacyFlag, ctxAlice);
assert("disabled flag → flag_disabled reason",
  resLegacy.value === false && resLegacy.reason.kind === "flag_disabled");

// ------------------------------------------------------------------
// Suite 5 — evaluateAll + EvaluationMap typing
// ------------------------------------------------------------------
console.log("\n── Suite 5: evaluateAll ──");

const log = createAuditLog();
const keys = [FLAG_BETA, FLAG_DARK, FLAG_OFF] as const;
const results: EvaluationMap<typeof keys[number]> = evaluateAll(keys, ctxAlice, registry, log);

assert("evaluateAll beta=true for alice",    results[FLAG_BETA] === true);
assert("evaluateAll legacy=false (disabled)", results[FLAG_OFF]  === false);
// dark-mode result depends on alice's bucket; just check it's boolean
assert("evaluateAll dark-mode is boolean",
  typeof results[FLAG_DARK] === "boolean");

// unknown flag key → treated as disabled
const unknownKey = toFlagKey("unknown-flag");
const resUnknown = evaluateAll([unknownKey], ctxBob, registry, log);
assert("unknown flag evaluates to false", resUnknown[unknownKey] === false);

// ------------------------------------------------------------------
// Suite 6 — AuditLog
// ------------------------------------------------------------------
console.log("\n── Suite 6: AuditLog ──");

// log already has 4 entries from Suite 5 (3 flags for alice + 1 unknown for bob)
assert("log.query() returns all 4 entries", log.query().length === 4);
assert("log.query(FLAG_BETA) returns 1 entry", log.query(FLAG_BETA).length === 1);

const latestBeta = log.latest(FLAG_BETA, USER_ALICE);
assert("log.latest returns correct entry",
  latestBeta !== undefined && latestBeta.flagKey === FLAG_BETA && latestBeta.userId === USER_ALICE);

assert("log.latest for unseen pair returns undefined",
  log.latest(FLAG_BETA, USER_BOB) === undefined);

// ------------------------------------------------------------------
// Suite 7 — aggregateStats
// ------------------------------------------------------------------
console.log("\n── Suite 7: aggregateStats ──");

// Add more evaluations to make stats meaningful
const log2 = createAuditLog();
const keys2 = [FLAG_BETA, FLAG_OFF] as const;
evaluateAll(keys2, ctxAlice, registry, log2); // beta=true, off=false
evaluateAll(keys2, ctxBob,   registry, log2); // beta=false (free plan, no override), off=false
evaluateAll(keys2, ctxCarol, registry, log2); // beta=true (pro), off=false

const stats = aggregateStats(log2);
const betaStats = stats.find(s => s.flagKey === FLAG_BETA);
const offStats  = stats.find(s => s.flagKey === FLAG_OFF);

assert("betaStats totalEvaluations = 3", betaStats?.totalEvaluations === 3);
assert("betaStats trueCount = 2 (alice + carol)", betaStats?.trueCount === 2);
assert("betaStats trueRate = 66.67",
  betaStats?.trueRate === Math.round((2 / 3) * 100 * 100) / 100);
assert("offStats trueCount = 0 (always disabled)", offStats?.trueCount === 0);
assert("offStats reasonCounts.flag_disabled = 3",
  offStats?.reasonCounts["flag_disabled"] === 3);
assert("betaStats reasonCounts has all three keys",
  betaStats !== undefined &&
  "flag_disabled" in betaStats.reasonCounts &&
  "rule_match"    in betaStats.reasonCounts &&
  "no_match"      in betaStats.reasonCounts);

// ------------------------------------------------------------------
// Summary
// ------------------------------------------------------------------
console.log(`\n${"─".repeat(40)}`);
console.log(`Results: ${passed} passed, ${failed} failed out of ${passed + failed} assertions`);
if (failed > 0) process.exit(1);
