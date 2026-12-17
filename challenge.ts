// challenge.ts
// ============================================================
// Typed Book Club: Reading List, Progress Tracking & Member Stats
// ============================================================
// REQUIREMENTS
// 1. Define a branded type `PageCount` (number) so raw numbers cannot be
//    accidentally used where a validated page count is expected.
// 2. Define a `BookStatus` discriminated union with three variants:
//    - "want-to-read"  — no extra fields
//    - "in-progress"   — currentPage: PageCount
//    - "finished"      — finishedAt: Date
// 3. Define a `Book` type with:
//    - id: string
//    - title: string
//    - author: string
//    - totalPages: PageCount
//    - status: BookStatus
// 4. Define a `ProgressEntry` type with:
//    - memberId: string
//    - bookId: string
//    - pagesRead: PageCount   ← cumulative pages read so far
//    - loggedAt: Date
// 5. Define a `MemberStats` type with:
//    - memberId: string
//    - totalBooksFinished: number
//    - totalPagesRead: PageCount
//    - averageCompletionPct: number  ← 0–100, averaged across all tracked books
// 6. Implement `toPageCount(n: number): PageCount`
//    - Throws a RangeError if n < 0 or not an integer.
// 7. Implement `addBook(list: Book[], book: Book): Book[]`
//    - Returns a new array with `book` appended.
//    - Throws an Error if a book with the same `id` already exists in `list`.
// 8. Implement `updateStatus(book: Book, status: BookStatus): Book`
//    - Returns a new Book object with the updated status.
//    - Throws an Error if transitioning from "finished" back to "want-to-read"
//      or "in-progress" (finished is terminal).
// 9. Implement `logProgress(entries: ProgressEntry[], entry: ProgressEntry): ProgressEntry[]`
//    - Returns a new array with `entry` appended.
//    - Throws an Error if `entry.pagesRead` exceeds the book's totalPages
//      … just kidding — the function does NOT receive the book list; trust the caller.
//    - Actually: throws an Error if there is already an entry for the same
//      memberId + bookId with a loggedAt that is >= entry.loggedAt
//      (entries must be strictly chronological per member+book pair).
// 10. Implement `computeStats(
//       memberId: string,
//       books: Book[],
//       entries: ProgressEntry[]
//     ): MemberStats`
//    - Filters entries to those belonging to `memberId`.
//    - For each book that has at least one entry for this member, takes the
//      LATEST entry (by loggedAt) as the current progress.
//    - totalBooksFinished: count of books whose status is "finished" AND
//      that also have at least one progress entry for this member.
//    - totalPagesRead: sum of pagesRead from the latest entry per book.
//    - averageCompletionPct: for each tracked book, pct = (latestPagesRead / totalPages) * 100,
//      clamped to 100; average across all tracked books (0 if none).

// ---------------------------------------------------------------------------
// 1. Branded type
// ---------------------------------------------------------------------------

declare const __pageCount: unique symbol;

export type PageCount = number & { readonly [__pageCount]: true };

// ---------------------------------------------------------------------------
// 2–4. Core domain types
// ---------------------------------------------------------------------------

export type BookStatus =
  // TODO: define three variants as a discriminated union on a `kind` field

  never; // replace this

export type Book = {
  // TODO: fill in fields per requirement 3
};

export type ProgressEntry = {
  // TODO: fill in fields per requirement 4
};

// ---------------------------------------------------------------------------
// 5. Stats type
// ---------------------------------------------------------------------------

export type MemberStats = {
  // TODO: fill in fields per requirement 5
};

// ---------------------------------------------------------------------------
// 6. toPageCount
// ---------------------------------------------------------------------------

export function toPageCount(n: number): PageCount {
  // TODO: validate and return branded PageCount
  throw new Error("Not implemented");
}

// ---------------------------------------------------------------------------
// 7. addBook
// ---------------------------------------------------------------------------

export function addBook(list: Book[], book: Book): Book[] {
  // TODO
  throw new Error("Not implemented");
}

// ---------------------------------------------------------------------------
// 8. updateStatus
// ---------------------------------------------------------------------------

export function updateStatus(book: Book, status: BookStatus): Book {
  // TODO: enforce terminal "finished" rule
  throw new Error("Not implemented");
}

// ---------------------------------------------------------------------------
// 9. logProgress
// ---------------------------------------------------------------------------

export function logProgress(
  entries: ProgressEntry[],
  entry: ProgressEntry
): ProgressEntry[] {
  // TODO: enforce chronological ordering per member+book pair
  throw new Error("Not implemented");
}

// ---------------------------------------------------------------------------
// 10. computeStats
// ---------------------------------------------------------------------------

export function computeStats(
  memberId: string,
  books: Book[],
  entries: ProgressEntry[]
): MemberStats {
  // TODO
  throw new Error("Not implemented");
}
