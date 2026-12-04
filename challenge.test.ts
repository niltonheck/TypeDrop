// challenge.test.ts
import {
  auditAccess,
  collectAllowedActions,
  evaluateAccess,
  evaluateCondition,
  evaluatePolicy,
  type AccessDecision,
  type AccessRequest,
  type Action,
  type Condition,
  type Frozen,
  type Policy,
  type PolicyId,
  type Principal,
  type Resource,
  type ResourceId,
  type Role,
  type TenantId,
  type UserId,
} from "./challenge";

// ── Helpers ──────────────────────────────────────────────────
const tid = (s: string) => s as TenantId;
const uid = (s: string) => s as UserId;
const rid = (s: string) => s as ResourceId;
const pid = (s: string) => s as PolicyId;

// ── Shared fixtures ───────────────────────────────────────────
const tenant = tid("tenant-acme");

const ownerRole: Role = { kind: "builtin", name: "owner" };
const viewerRole: Role = { kind: "builtin", name: "viewer" };
const editorRole: Role = { kind: "builtin", name: "editor" };

const serviceRole: Role = {
  kind: "service",
  serviceId: "svc-exporter",
  scopes: ["read", "write"],
};

const customRole: Role = {
  kind: "custom",
  name: "power-user",
  inherits: [editorRole, { kind: "builtin", name: "viewer" }],
};

const allowReadPolicy: Policy = {
  effect: "allow",
  id: pid("pol-read"),
  actions: ["read"],
  conditions: [],
};

const denyDeletePolicy: Policy = {
  effect: "deny",
  id: pid("pol-deny-delete"),
  actions: ["delete"],
  conditions: [],
};

const tenantMatchCondition: Condition = { type: "tenantMatch" };
const timeWindowCondition: Condition = {
  type: "timeWindow",
  startHour: 0,
  endHour: 23,
};
const ipAllowlistCondition: Condition = {
  type: "ipAllowlist",
  cidrs: ["10.0.0.1", "192.168.1.1"],
};

const resource: Resource = {
  id: rid("res-001"),
  tenantId: tenant,
  ownerId: uid("user-alice"),
};

const alicePrincipal: Principal = {
  userId: uid("user-alice"),
  tenantId: tenant,
  roles: [ownerRole],
  ip: "10.0.0.1",
  policies: [],
};

const bobPrincipal: Principal = {
  userId: uid("user-bob"),
  tenantId: tenant,
  roles: [viewerRole],
  ip: "1.2.3.4",
  policies: [denyDeletePolicy],
};

const now = new Date();

const aliceReadRequest: AccessRequest = {
  principal: alicePrincipal,
  resource,
  action: "read",
  requestedAt: now,
};

const bobDeleteRequest: AccessRequest = {
  principal: bobPrincipal,
  resource,
  action: "delete",
  requestedAt: now,
};

const aliceAdminRequest: AccessRequest = {
  principal: alicePrincipal,
  resource,
  action: "admin",
  requestedAt: now,
};

// ── TEST 1: collectAllowedActions ─────────────────────────────
const ownerActions = collectAllowedActions(ownerRole);
console.assert(
  ownerActions.has("admin") &&
    ownerActions.has("delete") &&
    ownerActions.has("share"),
  "TEST 1a FAILED: owner role should include admin, delete, share"
);

const customActions = collectAllowedActions(customRole);
console.assert(
  customActions.has("read") && customActions.has("write"),
  "TEST 1b FAILED: custom power-user should inherit read+write from editor"
);
console.assert(
  !customActions.has("admin"),
  "TEST 1c FAILED: custom power-user should NOT have admin"
);

const serviceActions = collectAllowedActions(serviceRole);
console.assert(
  serviceActions.has("read") && serviceActions.has("write") && serviceActions.size === 2,
  "TEST 1d FAILED: service role should have exactly read+write"
);

// ── TEST 2: evaluateCondition ─────────────────────────────────
console.assert(
  evaluateCondition(tenantMatchCondition, aliceReadRequest) === true,
  "TEST 2a FAILED: tenantMatch should pass when principal and resource share tenant"
);

const crossTenantRequest: AccessRequest = {
  ...aliceReadRequest,
  principal: { ...alicePrincipal, tenantId: tid("tenant-other") },
};
console.assert(
  evaluateCondition(tenantMatchCondition, crossTenantRequest) === false,
  "TEST 2b FAILED: tenantMatch should fail for cross-tenant request"
);

console.assert(
  evaluateCondition(timeWindowCondition, aliceReadRequest) === true,
  "TEST 2c FAILED: timeWindow 0-23 should always pass for any UTC hour"
);

console.assert(
  evaluateCondition(ipAllowlistCondition, aliceReadRequest) === true,
  "TEST 2d FAILED: alice's IP 10.0.0.1 should be in the allowlist"
);
console.assert(
  evaluateCondition(ipAllowlistCondition, bobDeleteRequest) === false,
  "TEST 2e FAILED: bob's IP 1.2.3.4 should NOT be in the allowlist"
);

// ── TEST 3: evaluatePolicy ────────────────────────────────────
console.assert(
  evaluatePolicy(allowReadPolicy, aliceReadRequest) === "allow",
  "TEST 3a FAILED: allow-read policy with no conditions should return 'allow' for read action"
);

console.assert(
  evaluatePolicy(allowReadPolicy, bobDeleteRequest) === "inapplicable",
  "TEST 3b FAILED: allow-read policy should be inapplicable for delete action"
);

console.assert(
  evaluatePolicy(denyDeletePolicy, bobDeleteRequest) === "deny",
  "TEST 3c FAILED: deny-delete policy should return 'deny' for delete action"
);

// ── TEST 4: evaluateAccess — granted ──────────────────────────
const grantedDecision = evaluateAccess(aliceReadRequest);
console.assert(
  grantedDecision.verdict === "granted",
  "TEST 4a FAILED: alice (owner) reading should be granted"
);

// ── TEST 5: evaluateAccess — explicit deny ────────────────────
const deniedDecision = evaluateAccess(bobDeleteRequest);
console.assert(
  deniedDecision.verdict === "denied",
  "TEST 5a FAILED: bob with explicit deny-delete policy should be denied"
);
if (deniedDecision.verdict === "denied") {
  console.assert(
    deniedDecision.reason === "explicit_deny",
    "TEST 5b FAILED: reason should be 'explicit_deny'"
  );
}

// ── TEST 6: evaluateAccess — no matching allow ────────────────
const noAllowPrincipal: Principal = {
  userId: uid("user-charlie"),
  tenantId: tenant,
  roles: [viewerRole],
  ip: "10.0.0.1",
  policies: [],
};
const charlieAdminRequest: AccessRequest = {
  principal: noAllowPrincipal,
  resource,
  action: "admin",
  requestedAt: now,
};
const noAllowDecision = evaluateAccess(charlieAdminRequest);
console.assert(
  noAllowDecision.verdict === "denied",
  "TEST 6a FAILED: viewer trying admin should be denied"
);
if (noAllowDecision.verdict === "denied") {
  console.assert(
    noAllowDecision.reason === "no_matching_allow",
    "TEST 6b FAILED: reason should be 'no_matching_allow'"
  );
}

// ── TEST 7: auditAccess appends to log ────────────────────────
const auditLog: Frozen<AccessDecision>[] = [];
const auditResult = auditAccess(aliceAdminRequest, auditLog);
console.assert(auditLog.length === 1, "TEST 7a FAILED: audit log should have 1 entry");
console.assert(
  auditLog[0].verdict === auditResult.verdict,
  "TEST 7b FAILED: log entry verdict should match returned decision"
);

console.log("All tests passed! ✅");
