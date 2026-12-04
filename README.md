# Typed Permission System: Role Hierarchies, Policy Evaluation & Access Audit

**Difficulty:** Hard

## Scenario

You're building the authorization core for a multi-tenant SaaS platform. Every API action must be checked against a policy engine that resolves role hierarchies, evaluates attribute-based conditions, and records a fully-typed access decision in an audit trail — the compiler must enforce every role shape, policy variant, condition predicate, and decision outcome.

## How to solve

1. Open `challenge.ts`
2. Implement the types and functions marked with `TODO`
3. Verify your solution using one of the methods below

### In CodeSandbox (recommended)

1. Click the **Open Devtool** icon in the top-right corner (or press `Ctrl + \``)
2. In the Devtools panel, click **Type Check + Run Tests** to validate your solution
3. For `console.log` output and assertion results, open your **browser DevTools** (`F12` > Console tab)

### Locally

```bash
npm install
npm test    # runs tsc --noEmit && tsx challenge.test.ts
```

## Evaluation Checklist

| Skill | Where in Code |
|---|---|
| Branded types (`Brand<T,B>`) | `TenantId`, `UserId`, `ResourceId`, `PolicyId` — prevents ID mix-ups at compile time |
| Discriminated unions | `Role` (kind), `Condition` (type), `Policy` (effect), `AccessDecision` (verdict) |
| `ReadonlyArray` / `ReadonlySet` | `Role.inherits`, `Policy.actions`, `Policy.conditions`, return types of `collectAllowedActions` |
| Recursive types | `Role.inherits: ReadonlyArray<Role>` enables arbitrarily deep custom role hierarchies |
| Mapped type utility (`Frozen<T>`) | Makes all `AccessDecision` fields readonly once appended to the audit log |
| Type narrowing / exhaustive switch | `collectAllowedActions`, `evaluateCondition`, `evaluatePolicy` — all switch on discriminant |
| `satisfies` / const assertions | Synthetic `PolicyId` casts in `evaluateAccess` step (b) |
| Generic cycle-guard pattern | `visited?: Set<Role>` parameter in `collectAllowedActions` and `resolveRolePolicies` |
| Union narrowing in return position | `evaluateAccess` must return the correct `AccessDecision` variant based on logic |
| Strict `null` handling | `failedPolicyId: PolicyId \| null` in the "denied" variant — must handle both branches |

## Bonus

Extend `Condition` with a `{ type: "customFn"; predicate: (req: AccessRequest) => boolean }` variant and update `evaluateCondition` to invoke it — without using `any` in the predicate's signature.
