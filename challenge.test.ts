// challenge.test.ts
import {
  toPageCount,
  addBook,
  updateStatus,
  logProgress,
  computeStats,
  type Book,
  type BookStatus,
  type ProgressEntry,
} from "./challenge";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const p = (n: number) => toPageCount(n);

const makeBook = (
  id: string,
  title: string,
  status: BookStatus,
  totalPages = p(300)
): Book => ({
  id,
  title,
  author: "Test Author",
  totalPages,
  status,
});

// ---------------------------------------------------------------------------
// Test 1 — toPageCount rejects negative / non-integer values
// ---------------------------------------------------------------------------

let threw = false;
try { toPageCount(-1); } catch { threw = true; }
console.assert(threw, "TEST 1a FAILED: toPageCount(-1) should throw");

threw = false;
try { toPageCount(3.5); } catch { threw = true; }
console.assert(threw, "TEST 1b FAILED: toPageCount(3.5) should throw");

console.assert(toPageCount(0) === 0, "TEST 1c FAILED: toPageCount(0) should return 0");

// ---------------------------------------------------------------------------
// Test 2 — addBook prevents duplicate ids
// ---------------------------------------------------------------------------

const bookA: Book = makeBook("b1", "Dune", { kind: "want-to-read" });
const bookB: Book = makeBook("b2", "Foundation", { kind: "want-to-read" });

const list1 = addBook([], bookA);
const list2 = addBook(list1, bookB);
console.assert(list2.length === 2, "TEST 2a FAILED: list should have 2 books");

threw = false;
try { addBook(list2, makeBook("b1", "Dupe", { kind: "want-to-read" })); } catch { threw = true; }
console.assert(threw, "TEST 2b FAILED: addBook should throw on duplicate id");

// ---------------------------------------------------------------------------
// Test 3 — updateStatus enforces terminal "finished" rule
// ---------------------------------------------------------------------------

const inProgressStatus: BookStatus = { kind: "in-progress", currentPage: p(120) };
const finishedStatus: BookStatus   = { kind: "finished", finishedAt: new Date() };

const bookInProgress = updateStatus(bookA, inProgressStatus);
console.assert(
  bookInProgress.status.kind === "in-progress",
  "TEST 3a FAILED: status should be in-progress"
);

const bookFinished = updateStatus(bookInProgress, finishedStatus);
console.assert(
  bookFinished.status.kind === "finished",
  "TEST 3b FAILED: status should be finished"
);

threw = false;
try {
  updateStatus(bookFinished, { kind: "want-to-read" });
} catch { threw = true; }
console.assert(threw, "TEST 3c FAILED: cannot revert from finished to want-to-read");

threw = false;
try {
  updateStatus(bookFinished, { kind: "in-progress", currentPage: p(50) });
} catch { threw = true; }
console.assert(threw, "TEST 3d FAILED: cannot revert from finished to in-progress");

// ---------------------------------------------------------------------------
// Test 4 — logProgress enforces chronological ordering
// ---------------------------------------------------------------------------

const t1 = new Date("2026-12-01T10:00:00Z");
const t2 = new Date("2026-12-05T10:00:00Z");
const t0 = new Date("2026-11-30T10:00:00Z"); // earlier than t1

const e1: ProgressEntry = { memberId: "m1", bookId: "b1", pagesRead: p(50),  loggedAt: t1 };
const e2: ProgressEntry = { memberId: "m1", bookId: "b1", pagesRead: p(150), loggedAt: t2 };

const log1 = logProgress([], e1);
const log2 = logProgress(log1, e2);
console.assert(log2.length === 2, "TEST 4a FAILED: should have 2 entries");

threw = false;
try {
  // t0 is before t1, which already exists — should throw
  logProgress(log2, { memberId: "m1", bookId: "b1", pagesRead: p(10), loggedAt: t0 });
} catch { threw = true; }
console.assert(threw, "TEST 4b FAILED: out-of-order entry should throw");

// ---------------------------------------------------------------------------
// Test 5 — computeStats aggregates correctly
// ---------------------------------------------------------------------------

const book300: Book = makeBook("b1", "Dune", finishedStatus, p(300));
const book200: Book = makeBook("b2", "Foundation", { kind: "in-progress", currentPage: p(100) }, p(200));

const allBooks = [book300, book200];

const entries: ProgressEntry[] = [
  { memberId: "m1", bookId: "b1", pagesRead: p(150), loggedAt: new Date("2026-12-01T00:00:00Z") },
  { memberId: "m1", bookId: "b1", pagesRead: p(300), loggedAt: new Date("2026-12-10T00:00:00Z") }, // latest for b1
  { memberId: "m1", bookId: "b2", pagesRead: p(100), loggedAt: new Date("2026-12-12T00:00:00Z") }, // latest for b2
  { memberId: "m2", bookId: "b1", pagesRead: p(300), loggedAt: new Date("2026-12-08T00:00:00Z") }, // different member
];

const stats = computeStats("m1", allBooks, entries);

console.assert(stats.memberId === "m1", "TEST 5a FAILED: memberId mismatch");

// m1 finished b1 (status=finished, has entry) → 1
console.assert(stats.totalBooksFinished === 1, `TEST 5b FAILED: expected 1 finished, got ${stats.totalBooksFinished}`);

// latest pagesRead: b1=300, b2=100 → total 400
console.assert(stats.totalPagesRead === 400, `TEST 5c FAILED: expected 400, got ${stats.totalPagesRead}`);

// b1: 300/300=100%, b2: 100/200=50% → avg = 75
console.assert(
  Math.abs(stats.averageCompletionPct - 75) < 0.01,
  `TEST 5d FAILED: expected 75%, got ${stats.averageCompletionPct}`
);

console.log("All tests passed! ✅");
