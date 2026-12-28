// ============================================================
// challenge.test.ts — run with: npx ts-node challenge.test.ts
// ============================================================
import {
  createPhone,
  createEmail,
  searchContacts,
  groupByInitial,
  exportSummary,
  Contact,
} from "./challenge";

// ------ Helpers ---------------------------------------------
let passed = 0;
let failed = 0;

function assert(label: string, condition: boolean): void {
  if (condition) {
    console.log(`  ✅  ${label}`);
    passed++;
  } else {
    console.error(`  ❌  ${label}`);
    failed++;
  }
}

function assertThrows(label: string, fn: () => unknown): void {
  try {
    fn();
    console.error(`  ❌  ${label} — expected a throw but got none`);
    failed++;
  } catch {
    console.log(`  ✅  ${label}`);
    passed++;
  }
}

// ------ Mock data -------------------------------------------
const phone1 = createPhone("+1 (800) 555-0100");
const phone2 = createPhone("020-7946-0958");
const email1 = createEmail("alice@example.com");
const email2 = createEmail("bob.smith@work.io");
const email3 = createEmail("carol@nowhere.net");
const email4 = createEmail("dan@acme.org");

const contacts: Contact[] = [
  {
    id: "1",
    firstName: "Alice",
    lastName: "Anderson",
    email: email1,
    phone: phone1,
    company: "Acme Corp",
  },
  {
    id: "2",
    firstName: "Bob",
    lastName: "Smith",
    email: email2,
    // no phone, no company → incomplete
  },
  {
    id: "3",
    firstName: "Carol",
    lastName: "Chen",
    email: email3,
    phone: phone2,
    // no company → incomplete
  },
  {
    id: "4",
    firstName: "Alice",
    lastName: "Zhou",
    email: email4,
    company: "Beta Ltd",
    // no phone → incomplete
  },
];

// ------ Tests -----------------------------------------------

console.log("\n── Smart constructors ──────────────────────────────────");

assertThrows(
  "createPhone throws on plain word",
  () => createPhone("not-a-phone")
);
assertThrows(
  "createEmail throws on missing @",
  () => createEmail("invalidemail.com")
);
assertThrows(
  "createEmail throws on missing dot after @",
  () => createEmail("bad@nodot")
);

console.log("\n── searchContacts ──────────────────────────────────────");

const byName = searchContacts(contacts, "name", "alice");
assert(
  'searchContacts by name "alice" returns 2 contacts',
  byName.length === 2
);
assert(
  "both Alices are returned",
  byName.every((c) => c.firstName === "Alice")
);

const byCompany = searchContacts(contacts, "company", "acme");
assert(
  'searchContacts by company "acme" returns 1 contact',
  byCompany.length === 1 && byCompany[0].id === "1"
);

const noMatch = searchContacts(contacts, "email", "zzz");
assert("searchContacts returns [] on no match", noMatch.length === 0);

console.log("\n── groupByInitial ──────────────────────────────────────");

const groups = groupByInitial(contacts);
assert(
  'groupByInitial has key "A" with 2 contacts',
  Array.isArray(groups["A"]) && groups["A"].length === 2
);
assert(
  'groupByInitial has key "B" with 1 contact',
  Array.isArray(groups["B"]) && groups["B"].length === 1
);
assert(
  'groupByInitial has key "C" with 1 contact',
  Array.isArray(groups["C"]) && groups["C"].length === 1
);

console.log("\n── exportSummary ───────────────────────────────────────");

const summary = exportSummary(contacts);
assert("totalContacts is 4", summary.totalContacts === 4);
assert('byInitial["A"] is 2', summary.byInitial["A"] === 2);
assert('byInitial["B"] is 1', summary.byInitial["B"] === 1);
assert(
  "incomplete has 3 contacts (Bob, Carol, Alice Zhou)",
  summary.incomplete.length === 3
);
assert(
  "Alice Anderson is NOT in incomplete",
  !summary.incomplete.some((c) => c.id === "1")
);

// ------ Summary ---------------------------------------------
console.log(`\n${"─".repeat(52)}`);
console.log(`Results: ${passed} passed, ${failed} failed out of ${passed + failed} tests`);
if (failed > 0) process.exit(1);
