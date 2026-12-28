# Typed Contact Book: Search, Grouping & Export Summary

**Difficulty:** Easy

## Scenario

You're building the core logic for a personal contact management app (think Google Contacts or Apple Contacts). Contacts carry typed personal details with branded phone numbers and emails, a search function narrows results by field, contacts are grouped by their first-name initial, and an export summary counts totals per group and flags any contacts missing required fields.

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

| Skill | Where in the code |
|---|---|
| Branded types (`unique symbol`) | `PhoneNumber`, `EmailAddress` declarations |
| Union types | `ContactField` = `"name" \| "email" \| "phone" \| "company"` |
| Smart constructors with runtime validation | `createPhone`, `createEmail` |
| `readonly` arrays & interface fields | `Contact` interface, function parameters |
| `Record<K, V>` utility type | `groupByInitial` return type, `ExportSummary.byInitial` |
| Optional fields & nullish coalescing | `phone?`, `company?` in `Contact`; `?? ""` in `searchContacts` |
| Type narrowing (undefined check) | `incomplete` filter in `exportSummary` |
| `satisfies` / strict assignment checks | Branded types prevent raw string assignment |
| Immutability discipline | `readonly Contact[]` parameters throughout |

## Bonus

Extend `searchContacts` to accept an optional array of `ContactField` values and return contacts that match the query in **any** of the specified fields, with the return type narrowed to `Contact[]` via a type-safe field resolver.
