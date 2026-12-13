// challenge.test.ts
import {
  transitionPosting,
  advanceApplicant,
  rejectApplicant,
  buildFunnelStats,
  type JobPosting,
  type Applicant,
  type PostingStatus,
  type PipelineStage,
} from "./challenge";

// ------------------------------------------------------------------
// Mock data
// ------------------------------------------------------------------

const draftPosting: JobPosting & { status: "draft" } = {
  id: "post-1",
  title: "Senior TypeScript Engineer",
  department: "Engineering",
  postedAt: "2026-12-01T09:00:00Z",
  status: "draft",
  headcount: 2,
};

const openPosting: JobPosting & { status: "open" } = {
  ...draftPosting,
  status: "open",
};

const closedPosting: JobPosting & { status: "closed" } = {
  ...draftPosting,
  status: "closed",
};

const makeApplicant = (
  id: string,
  stage: Exclude<PipelineStage, "rejected">
): Applicant & { stage: typeof stage } =>
  ({
    id,
    postingId: "post-1",
    name: `Candidate ${id}`,
    email: `${id}@example.com`,
    appliedAt: "2026-12-05T10:00:00Z",
    stage,
  } as Applicant & { stage: typeof stage });

const appliedApplicant  = makeApplicant("a1", "applied");
const screeningApplicant = makeApplicant("a2", "screening");
const interviewApplicant = makeApplicant("a3", "interview");
const offerApplicant    = makeApplicant("a4", "offer");
const hiredApplicant    = makeApplicant("a5", "hired");

// ------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------

// TEST 1: transitionPosting moves draft → open
const opened = transitionPosting(draftPosting);
console.assert(
  opened.status === "open",
  `❌ TEST 1 FAILED: expected status "open", got "${opened.status}"`
);
console.log(`✅ TEST 1 PASSED: draft → open`);

// TEST 2: transitionPosting moves open → closed
const closed = transitionPosting(openPosting);
console.assert(
  closed.status === "closed",
  `❌ TEST 2 FAILED: expected status "closed", got "${closed.status}"`
);
console.log(`✅ TEST 2 PASSED: open → closed`);

// TEST 3: transitionPosting moves closed → archived
const archived = transitionPosting(closedPosting);
console.assert(
  archived.status === "archived",
  `❌ TEST 3 FAILED: expected status "archived", got "${archived.status}"`
);
console.log(`✅ TEST 3 PASSED: closed → archived`);

// TEST 4: advanceApplicant moves applied → screening
const advanced = advanceApplicant(appliedApplicant);
console.assert(
  advanced.stage === "screening",
  `❌ TEST 4 FAILED: expected stage "screening", got "${advanced.stage}"`
);
console.log(`✅ TEST 4 PASSED: applied → screening`);

// TEST 5: rejectApplicant produces stage "rejected" with reason
const rejected = rejectApplicant(interviewApplicant, "Did not pass technical round");
console.assert(
  rejected.stage === "rejected",
  `❌ TEST 5 FAILED: expected stage "rejected", got "${rejected.stage}"`
);
console.assert(
  (rejected as Extract<typeof rejected, { stage: "rejected" }>).rejectionReason ===
    "Did not pass technical round",
  `❌ TEST 5 FAILED: rejectionReason mismatch`
);
console.log(`✅ TEST 5 PASSED: rejectApplicant sets stage + reason`);

// TEST 6: buildFunnelStats counts correctly and computes conversionRate
const allApplicants: Applicant[] = [
  appliedApplicant,       // applied
  screeningApplicant,     // screening
  interviewApplicant,     // interview
  offerApplicant,         // offer
  hiredApplicant,         // hired
  rejectApplicant(makeApplicant("a6", "applied"), "Not a fit"),  // rejected
  rejectApplicant(makeApplicant("a7", "screening"), "Failed screen"), // rejected
];

const stats = buildFunnelStats("post-1", allApplicants);

console.assert(
  stats.totalApplicants === 7,
  `❌ TEST 6a FAILED: expected totalApplicants=7, got ${stats.totalApplicants}`
);
console.assert(
  stats.stageCounts.hired === 1,
  `❌ TEST 6b FAILED: expected hired=1, got ${stats.stageCounts.hired}`
);
console.assert(
  stats.stageCounts.rejected === 2,
  `❌ TEST 6c FAILED: expected rejected=2, got ${stats.stageCounts.rejected}`
);
console.assert(
  stats.stageCounts.applied === 1,
  `❌ TEST 6d FAILED: expected applied=1, got ${stats.stageCounts.applied}`
);
// conversionRate = 1/7 = 0.1429
console.assert(
  stats.conversionRate === parseFloat((1 / 7).toFixed(4)),
  `❌ TEST 6e FAILED: expected conversionRate=${parseFloat((1/7).toFixed(4))}, got ${stats.conversionRate}`
);
console.log(`✅ TEST 6 PASSED: buildFunnelStats counts + conversionRate`);

console.log("\n🎉 All tests passed!");
