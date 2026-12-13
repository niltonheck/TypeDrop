// ============================================================
// Typed Job Board: Posting Lifecycle, Applicant Pipeline & Hiring Funnel Stats
// ============================================================
// REQUIREMENTS
// 1. Define the discriminated-union PostingStatus and JobPosting types.
// 2. Define the discriminated-union PipelineStage and Applicant types.
// 3. Implement transitionPosting — advances a posting through its lifecycle;
//    illegal transitions must be rejected at the type level.
// 4. Implement advanceApplicant — moves an applicant to the next pipeline stage;
//    only valid forward transitions are allowed (no skipping, no going back).
// 5. Implement buildFunnelStats — given a posting ID and the full applicant list,
//    return a FunnelStats object with per-stage counts and a conversion rate
//    (hired / applied, rounded to 4 decimal places).
// ============================================================

// ------------------------------------------------------------------
// 1. POSTING STATUS
// A posting moves strictly forward through these statuses:
//   draft → open → closed → archived
// ------------------------------------------------------------------

/** TODO: define PostingStatus as a union of the four string literals */
export type PostingStatus = TODO;

/** All valid forward transitions as a mapped/conditional type.
 *  draft  → open
 *  open   → closed
 *  closed → archived
 *  archived → never  (terminal)
 */
export type NextPostingStatus<S extends PostingStatus> = TODO;

// ------------------------------------------------------------------
// 2. JOB POSTING
// ------------------------------------------------------------------

export type JobPosting = {
  id: string;
  title: string;
  department: string;
  /** ISO-8601 date string */
  postedAt: string;
  status: PostingStatus;
  /** Maximum number of open roles; undefined means unlimited */
  headcount: number | undefined;
};

// ------------------------------------------------------------------
// 3. PIPELINE STAGE
// A candidate moves strictly forward through these stages:
//   applied → screening → interview → offer → hired
//   At any stage the candidate may be rejected (terminal).
// ------------------------------------------------------------------

/** TODO: define PipelineStage as a union of the six string literals */
export type PipelineStage = TODO;

/** TODO: define NextPipelineStage — maps each non-terminal stage to the
 *  next one; both "hired" and "rejected" map to never. */
export type NextPipelineStage<S extends PipelineStage> = TODO;

// ------------------------------------------------------------------
// 4. APPLICANT
// Use a discriminated union so "rejected" applicants carry a rejectionReason
// and all others carry only their current stage.
// ------------------------------------------------------------------

type ApplicantBase = {
  id: string;
  postingId: string;
  name: string;
  email: string;
  /** ISO-8601 date string */
  appliedAt: string;
};

/** TODO: define Applicant as a discriminated union:
 *   - stage !== "rejected": { stage: Exclude<PipelineStage, "rejected"> }
 *   - stage === "rejected": { stage: "rejected"; rejectionReason: string }
 */
export type Applicant = TODO;

// ------------------------------------------------------------------
// 5. FUNNEL STATS
// ------------------------------------------------------------------

/** Per-stage count — every PipelineStage must have an entry */
export type StageCounts = Record<PipelineStage, number>;

export type FunnelStats = {
  postingId: string;
  totalApplicants: number;
  stageCounts: StageCounts;
  /** hired / totalApplicants, rounded to 4 decimal places; 0 if no applicants */
  conversionRate: number;
};

// ------------------------------------------------------------------
// 6. FUNCTION SIGNATURES — implement these
// ------------------------------------------------------------------

/**
 * Advance a posting's status to the next valid status.
 * The return type must reflect the new status (not just PostingStatus).
 *
 * @example
 *   transitionPosting({ ...posting, status: "draft" })
 *   // => { ...posting, status: "open" }
 */
// TODO: implement transitionPosting
export function transitionPosting<S extends PostingStatus>(
  posting: JobPosting & { status: S }
): NextPostingStatus<S> extends never
  ? never
  : JobPosting & { status: NextPostingStatus<S> } {
  // TODO: fill in the implementation
  throw new Error("Not implemented");
}

/**
 * Advance an applicant to the next pipeline stage.
 * Applicants in terminal stages ("hired" | "rejected") cannot be advanced.
 * The return type must reflect the new stage.
 *
 * @example
 *   advanceApplicant({ ...applicant, stage: "applied" })
 *   // => { ...applicant, stage: "screening" }
 */
// TODO: implement advanceApplicant
export function advanceApplicant<S extends Exclude<PipelineStage, "hired" | "rejected">>(
  applicant: Applicant & { stage: S }
): Applicant & { stage: NextPipelineStage<S> } {
  // TODO: fill in the implementation
  throw new Error("Not implemented");
}

/**
 * Reject an applicant at their current (non-terminal) stage.
 * Returns an Applicant whose stage is "rejected" and carries a rejectionReason.
 */
export function rejectApplicant(
  applicant: Applicant & { stage: Exclude<PipelineStage, "hired" | "rejected"> },
  reason: string
): Applicant & { stage: "rejected" } {
  // TODO: fill in the implementation
  throw new Error("Not implemented");
}

/**
 * Build funnel statistics for a single posting.
 * - Count applicants per stage (all stages must appear in stageCounts, defaulting to 0).
 * - conversionRate = stageCounts.hired / totalApplicants (4 decimal places), or 0 if no applicants.
 */
export function buildFunnelStats(postingId: string, applicants: Applicant[]): FunnelStats {
  // TODO: fill in the implementation
  throw new Error("Not implemented");
}
