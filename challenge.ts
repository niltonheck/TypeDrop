// ============================================================
// Typed Permission System: Role Hierarchies, Policy Evaluation
// & Access Audit
// ============================================================
// REQUIREMENTS (read all before writing any code)
//
// 1. Define a branded `TenantId`, `UserId`, `ResourceId`, and
//    `PolicyId` type so IDs of different kinds are never mixed up.
//
// 2. Define the `Action` union — the exact set of operations a
//    caller may attempt:
//    "read" | "write" | "delete" | "admin" | "share"
//
// 3. Define a `Role` discriminated union with three members:
//    a. { kind: "builtin"; name: "viewer" | "editor" | "owner" }
//    b. { kind: "custom"; name: string; inherits: ReadonlyArray<Role> }
//    c. { kind: "service"; serviceId: string; scopes: ReadonlyArray<Action> }
//
// 4. Define a `Condition` discriminated union for attribute-based
//    conditions that a policy may attach:
//    a. { type: "resourceOwner" }          — caller must own the resource
//    b. { type: "tenantMatch" }            — caller's tenant === resource's tenant
//    c. { type: "timeWindow"; startHour: number; endHour: number }
//       — current UTC hour must be within [startHour, endHour)
//    d. { type: "ipAllowlist"; cidrs: ReadonlyArray<string> }
//       — caller IP must be in one of the CIDR blocks (treat as opaque strings)
//
// 5. Define a `Policy` discriminated union:
//    a. { effect: "allow"; id: PolicyId; actions: ReadonlyArray<Action>;
//         conditions: ReadonlyArray<Condition> }
//    b. { effect: "deny";  id: PolicyId; actions: ReadonlyArray<Action>;
//         conditions: ReadonlyArray<Condition> }
//    An "allow" policy grants access; a "deny" ALWAYS overrides any "allow".
//
// 6. Define `Principal` — the entity making the request:
//    { userId: UserId; tenantId: TenantId; roles: ReadonlyArray<Role>;
//      ip: string; policies: ReadonlyArray<Policy> }
//
// 7. Define `Resource`:
//    { id: ResourceId; tenantId: TenantId; ownerId: UserId }
//
// 8. Define `AccessRequest`:
//    { principal: Principal; resource: Resource; action: Action;
//      requestedAt: Date }
//
// 9. Define the `AccessDecision` discriminated union:
//    a. { verdict: "granted"; requestId: string; grantedBy: PolicyId }
//    b. { verdict: "denied";  requestId: string;
//         reason: "explicit_deny" | "no_matching_allow" | "condition_failed";
//         failedPolicyId: PolicyId | null }
//
// 10. Implement `collectAllowedActions(role: Role): ReadonlySet<Action>`
//     The built-in role permissions are:
//       viewer  → ["read"]
//       editor  → ["read", "write"]
//       owner   → ["read", "write", "delete", "share", "admin"]
//     For "custom" roles, union the allowed actions from all inherited
//     roles (recursively). For "service" roles, return the scopes directly.
//     Guard against infinite recursion via a `visited` Set of role references.
//
// 11. Implement `evaluateCondition(
//       condition: Condition,
//       request: AccessRequest
//     ): boolean`
//     Apply the logic described in requirement 4.
//     For "timeWindow", use `request.requestedAt.getUTCHours()`.
//     For "ipAllowlist", return true if `request.principal.ip` is
//     found in `condition.cidrs` (exact string match is fine).
//
// 12. Implement `evaluatePolicy(
//       policy: Policy,
//       request: AccessRequest
//     ): "allow" | "deny" | "inapplicable"`
//     Returns:
//       "inapplicable" — the action is not in policy.actions
//       "allow"        — effect is "allow" AND all conditions pass
//       "deny"         — effect is "deny"  AND all conditions pass
//       "inapplicable" — conditions fail (policy doesn't apply)
//
// 13. Implement `resolveRolePolicies(role: Role): ReadonlyArray<Policy>`
//     Collect every policy that can be inferred from a role:
//     - "builtin" / "service": return [] (no inline policies on roles;
//       actions come from collectAllowedActions)
//     - "custom": recursively gather policies from all inherited roles.
//     Guard against cycles the same way as in requirement 10.
//
// 14. Implement `evaluateAccess(request: AccessRequest): AccessDecision`
//     Full evaluation algorithm:
//     a. Gather all effective policies: principal.policies PLUS
//        policies resolved from each role via resolveRolePolicies.
//     b. Additionally, synthesise one "allow" Policy per role using
//        collectAllowedActions — if the requested action is in the
//        allowed set, treat it as a policy with no conditions whose
//        effect is "allow". Use a deterministic synthetic PolicyId
//        (e.g. `"synthetic-<role.kind>-<index>" as PolicyId`).
//     c. Evaluate every policy with evaluatePolicy.
//     d. If ANY "deny" result exists → verdict "denied",
//        reason "explicit_deny", failedPolicyId = that policy's id.
//     e. If at least one "allow" result exists → verdict "granted",
//        grantedBy = first matching allow policy's id.
//     f. Otherwise → verdict "denied", reason "no_matching_allow",
//        failedPolicyId = null.
//     Generate requestId as `crypto.randomUUID()`.
//
// 15. Implement `auditAccess(
//       request: AccessRequest,
//       log: AccessDecision[]
//     ): AccessDecision`
//     Calls evaluateAccess, pushes the decision into `log`, and
//     returns the decision. The function must be typed so that
//     `log` is mutable but `AccessDecision` entries are readonly
//     once pushed (use a mapped-type helper `Frozen<T>` that makes
//     all properties readonly, and type the log as `Frozen<AccessDecision>[]`).
//
// ============================================================
// Branded ID helper (do not change)
// ============================================================

declare const __brand: unique symbol;
type Brand<T, B> = T & { readonly [__brand]: B };

// ============================================================
// TODO: your type definitions below
// ============================================================

export type TenantId = Brand<string, "TenantId">;
export type UserId = Brand<string, "UserId">;
export type ResourceId = Brand<string, "ResourceId">;
export type PolicyId = Brand<string, "PolicyId">;

export type Action = /* TODO */ never;

export type Role = /* TODO */ never;

export type Condition = /* TODO */ never;

export type Policy = /* TODO */ never;

export type Principal = /* TODO */ never;

export type Resource = /* TODO */ never;

export type AccessRequest = /* TODO */ never;

export type AccessDecision = /* TODO */ never;

// Frozen<T>: make every property of T deeply readonly
export type Frozen<T> = /* TODO */ never;

// ============================================================
// TODO: your function implementations below
// ============================================================

export function collectAllowedActions(
  role: Role,
  visited?: Set<Role>
): ReadonlySet<Action> {
  // TODO
  throw new Error("Not implemented");
}

export function evaluateCondition(
  condition: Condition,
  request: AccessRequest
): boolean {
  // TODO
  throw new Error("Not implemented");
}

export function evaluatePolicy(
  policy: Policy,
  request: AccessRequest
): "allow" | "deny" | "inapplicable" {
  // TODO
  throw new Error("Not implemented");
}

export function resolveRolePolicies(
  role: Role,
  visited?: Set<Role>
): ReadonlyArray<Policy> {
  // TODO
  throw new Error("Not implemented");
}

export function evaluateAccess(request: AccessRequest): AccessDecision {
  // TODO
  throw new Error("Not implemented");
}

export function auditAccess(
  request: AccessRequest,
  log: Frozen<AccessDecision>[]
): AccessDecision {
  // TODO
  throw new Error("Not implemented");
}
