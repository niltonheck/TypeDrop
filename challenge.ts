// ============================================================
// Typed Contact Book: Search, Grouping & Export Summary
// ============================================================
// REQUIREMENTS
// 1. Define branded types `PhoneNumber` and `EmailAddress` so raw
//    strings cannot be accidentally assigned to those fields.
// 2. Define a `ContactField` union of the searchable field names
//    ("name" | "email" | "phone" | "company").
// 3. Implement `createPhone` and `createEmail` smart constructors
//    that validate format and return the branded types (or throw).
// 4. Implement `searchContacts` — filters contacts whose value at
//    the given field contains the query string (case-insensitive).
//    Searching by "phone" should match the raw string of the number.
// 5. Implement `groupByInitial` — returns a `Record<string, Contact[]>`
//    keyed by the uppercased first letter of `firstName`.
// 6. Implement `exportSummary` — returns an `ExportSummary` where:
//    a. `totalContacts` is the full count.
//    b. `byInitial` maps each initial to its contact count.
//    c. `incomplete` lists contacts missing `company` OR `phone`.
// ============================================================

// ------ Branded primitives ----------------------------------

declare const __phone__: unique symbol;
declare const __email__: unique symbol;

export type PhoneNumber = string & { readonly [__phone__]: true };
export type EmailAddress = string & { readonly [__email__]: true };

// ------ Core domain types -----------------------------------

export interface Contact {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: EmailAddress;
  readonly phone?: PhoneNumber;        // optional
  readonly company?: string;           // optional
}

export type ContactField = "name" | "email" | "phone" | "company";

// ------ Export summary --------------------------------------

export interface ExportSummary {
  readonly totalContacts: number;
  readonly byInitial: Record<string, number>;
  readonly incomplete: Contact[];      // missing phone OR company
}

// ------ Smart constructors ----------------------------------

/**
 * TODO: Validate that `raw` matches a minimal phone pattern:
 *   - Digits, spaces, hyphens, plus sign, parentheses only.
 *   - At least 7 digits present.
 * Throw a TypeError with message `"Invalid phone number: <raw>"` on failure.
 */
export function createPhone(raw: string): PhoneNumber {
  // TODO
  throw new Error("Not implemented");
}

/**
 * TODO: Validate that `raw` contains exactly one "@" with at least one
 * character before it and a "." somewhere after it.
 * Throw a TypeError with message `"Invalid email address: <raw>"` on failure.
 */
export function createEmail(raw: string): EmailAddress {
  // TODO
  throw new Error("Not implemented");
}

// ------ Search ----------------------------------------------

/**
 * TODO: Return every contact where the value of `field` contains
 * `query` (case-insensitive).
 *
 * Field mapping:
 *   "name"    → `${firstName} ${lastName}`  (full name)
 *   "email"   → `email`
 *   "phone"   → `phone ?? ""`
 *   "company" → `company ?? ""`
 *
 * Requirements:
 *   - Return an empty array when no contacts match.
 *   - The original `contacts` array must NOT be mutated.
 */
export function searchContacts(
  contacts: readonly Contact[],
  field: ContactField,
  query: string
): Contact[] {
  // TODO
  throw new Error("Not implemented");
}

// ------ Grouping --------------------------------------------

/**
 * TODO: Group contacts by the uppercased first letter of `firstName`.
 *
 * Requirements:
 *   - Contacts in each group preserve their original relative order.
 *   - Keys are single uppercase ASCII letters.
 *   - Contacts whose `firstName` is empty go under the key "#".
 */
export function groupByInitial(contacts: readonly Contact[]): Record<string, Contact[]> {
  // TODO
  throw new Error("Not implemented");
}

// ------ Export summary --------------------------------------

/**
 * TODO: Build and return an `ExportSummary`.
 *
 * Requirements:
 *   - `totalContacts` = contacts.length
 *   - `byInitial`     = each initial mapped to the count of contacts in that group
 *   - `incomplete`    = contacts where `phone` is undefined OR `company` is undefined
 */
export function exportSummary(contacts: readonly Contact[]): ExportSummary {
  // TODO
  throw new Error("Not implemented");
}
