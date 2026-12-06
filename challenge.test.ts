// challenge.test.ts
import {
  UserRow,
  DepartmentRow,
  FilterClause,
  selectColumns,
  joinTables,
  applyFilters,
  paginateResults,
  buildQuery,
  PrefixKeys,
} from "./challenge";

// ------------------------------------------------------------------
// Mock data
// ------------------------------------------------------------------

function makeUser(overrides: Partial<Omit<UserRow, "__brand">>): UserRow {
  return {
    __brand: "UserRow" as const,
    id: 1,
    name: "Alice",
    email: "alice@example.com",
    age: 30,
    departmentId: 10,
    createdAt: "2024-01-15T08:00:00Z",
    ...overrides,
  } as UserRow;
}

const USERS: UserRow[] = [
  makeUser({ id: 1, name: "Alice",   age: 30, departmentId: 10 }),
  makeUser({ id: 2, name: "Bob",     age: 24, departmentId: 20 }),
  makeUser({ id: 3, name: "Carol",   age: 35, departmentId: 10 }),
  makeUser({ id: 4, name: "Dave",    age: 28, departmentId: 30 }),
  makeUser({ id: 5, name: "Eve",     age: 22, departmentId: 20 }),
  makeUser({ id: 6, name: "Frank",   age: 41, departmentId: 10 }),
  makeUser({ id: 7, name: "Grace",   age: 29, departmentId: 30 }),
  makeUser({ id: 8, name: "Heidi",   age: 33, departmentId: 20 }),
  makeUser({ id: 9, name: "Ivan",    age: 19, departmentId: 10 }),
  makeUser({ id: 10, name: "Judy",   age: 45, departmentId: 30 }),
];

const DEPT_ROW: DepartmentRow = {
  __brand: "DepartmentRow" as const,
  id: 10,
  name: "Engineering",
  budget: 500000,
  headCount: 4,
} as DepartmentRow;

// ------------------------------------------------------------------
// Test 1 — applyFilters: BETWEEN + IN
// ------------------------------------------------------------------
const ageFilter: FilterClause<UserRow> = { op: "BETWEEN", column: "age", min: 25, max: 35 };
const deptFilter: FilterClause<UserRow> = { op: "IN", column: "departmentId", values: [10, 20] };

const filtered = applyFilters(USERS, [ageFilter, deptFilter]);

// Alice(30,10), Carol(35,10), Bob(24,20)→NO, Heidi(33,20)→YES
// Expected: Alice(30,dept10), Carol(35,dept10), Heidi(33,dept20)
console.assert(
  filtered.length === 3,
  `Test 1 FAILED: expected 3 rows, got ${filtered.length}`
);
console.assert(
  filtered.every((u) => u.age >= 25 && u.age <= 35),
  "Test 1 FAILED: age out of BETWEEN range"
);
console.assert(
  filtered.every((u) => [10, 20].includes(u.departmentId)),
  "Test 1 FAILED: departmentId not in IN list"
);
console.log("Test 1 PASSED — applyFilters (BETWEEN + IN)");

// ------------------------------------------------------------------
// Test 2 — selectColumns: returns only requested keys
// ------------------------------------------------------------------
const partial = selectColumns(USERS[0], ["id", "name", "age"] as const);

console.assert(
  "id" in partial && "name" in partial && "age" in partial,
  "Test 2 FAILED: missing expected keys"
);
console.assert(
  !("email" in partial) && !("departmentId" in partial),
  "Test 2 FAILED: unexpected keys present"
);
console.log("Test 2 PASSED — selectColumns");

// ------------------------------------------------------------------
// Test 3 — joinTables: prefixed keys, no originals
// ------------------------------------------------------------------
const joined = joinTables(USERS[0], "u_", DEPT_ROW, "d_");

console.assert(
  "u_id" in joined && "u_name" in joined && "d_budget" in joined,
  "Test 3 FAILED: expected prefixed keys missing"
);
console.assert(
  !("id" in joined) && !("name" in joined),
  "Test 3 FAILED: original (un-prefixed) keys must not appear"
);
console.log("Test 3 PASSED — joinTables");

// ------------------------------------------------------------------
// Test 4 — paginateResults: correct slice & metadata
// ------------------------------------------------------------------
const page2 = paginateResults(USERS, 2, 3);

console.assert(page2.data.length === 3, `Test 4 FAILED: expected 3 rows on page 2, got ${page2.data.length}`);
console.assert(page2.page === 2, "Test 4 FAILED: page should be 2");
console.assert(page2.totalCount === 10, `Test 4 FAILED: totalCount should be 10, got ${page2.totalCount}`);
console.assert(page2.totalPages === 4, `Test 4 FAILED: totalPages should be 4 (ceil(10/3)), got ${page2.totalPages}`);
console.assert(
  page2.data[0].id === USERS[3].id,
  `Test 4 FAILED: first row on page 2 should be index 3, got id=${page2.data[0].id}`
);
console.log("Test 4 PASSED — paginateResults");

// ------------------------------------------------------------------
// Test 5 — buildQuery: end-to-end pipeline
// ------------------------------------------------------------------
const gtFilter: FilterClause<UserRow> = { op: "GT", column: "age", value: 28 };

const result = buildQuery({
  dataset: USERS,
  filters: [gtFilter],
  columns: ["id", "name", "age"] as const,
  page: 1,
  pageSize: 3,
});

// Users with age > 28: Alice(30), Carol(35), Dave→NO(28), Frank(41), Grace(29), Heidi(33), Judy(45) = 6 rows
console.assert(
  result.rows.totalCount === 6,
  `Test 5 FAILED: expected 6 total rows after GT filter, got ${result.rows.totalCount}`
);
console.assert(
  result.rows.data.length === 3,
  `Test 5 FAILED: page 1 with pageSize 3 should have 3 rows, got ${result.rows.data.length}`
);
console.assert(
  result.appliedFilterCount === 1,
  `Test 5 FAILED: appliedFilterCount should be 1, got ${result.appliedFilterCount}`
);
console.assert(
  typeof result.executedAtMs === "number",
  "Test 5 FAILED: executedAtMs must be a number"
);
// Verify column projection — 'email' must not appear
console.assert(
  result.rows.data.every((r) => !("email" in r)),
  "Test 5 FAILED: email column should not appear in projected rows"
);
console.log("Test 5 PASSED — buildQuery end-to-end");
