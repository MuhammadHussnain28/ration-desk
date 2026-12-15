# Plan: Families registration and eligibility

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Put all validation, CNIC masking, and eligibility rules inside pure functions in `lib/ration-desk.ts` with isolated per-desk state (no globals). Write all Vitest tests for `R1-a` through `R10-a` first so they fail, then implement `lib/ration-desk.ts` step by step. Finally, build the `/families` client page in Next.js that loads and saves `DeskData` in `localStorage` using `createRationDesk(saved)` and `getData()`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, `getData` |
| tests/01-families.test.ts | new | Automated Vitest tests for all 22 criteria (`R1-a` to `R10-a`) |
| app/families/page.tsx | new | Families registration form, status/error banner, masked CNIC family table, and `localStorage` persistence |
| app/page.tsx | changed | Home page with simple navigation menu linking to `/families` (and future pages) |

## 3. Data
Stored inside each `RationDesk` instance (and serialized to `localStorage` under key `"ration-desk-data"` via `getData()`):
```json
{
  "families": [
    {
      "name": "Rashid Ali",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 5,
      "income": 40000,
      "status": "eligible"
    }
  ],
  "stock": { "flour": 0, "rice": 0, "sugar": 0, "oil": 0, "daal": 0 },
  "distributions": [],
  "lastSlipNumber": 0
}
```
Note: `getData()` also includes `families` list so the UI can render all registered families while keeping `getFamily(cnic)` intact.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | `string` | masked string `"42101-*******-1"` | R9 |
| `createRationDesk(saved?)` | optional `DeskData` | `RationDesk` instance with isolated state | R1–R10 |
| `registerFamily(input)` | `FamilyInput` | `{ ok: true, status }` or `{ ok: false, error }` | R1, R2, R3, R4, R5, R6, R7, R8, R10 |
| `getFamily(cnic)` | `string` | `Family \| undefined` | R2, R7 |
| `getData()` | none | serializable `DeskData` snapshot | R1–R10 |

## 5. Screens
- Top navigation bar linking `/` (Home) and `/families` (Families).
- **Register Family Form (`/families`):**
  - Inputs: Head of Family Name, CNIC (`42101-1234567-1`), Phone (`03001234567`), Area (dropdown of the 5 areas), Members (number), Monthly Income (number), and a **Register** button.
  - Feedback box: Shows assigned status (`eligible`, `review`, or `not_eligible`) on success, or a clear error message on failure.
- **Registered Families List (`/families`):**
  - Table showing Name, **Masked CNIC** (`maskCnic`), Area, Members, and Status.
  - Loads saved data from `localStorage` inside `useEffect` on mount and saves `desk.getData()` after each successful registration.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: empty or whitespace name is refused | R1-a | tests/01-families.test.ts |
| R2-a: valid CNIC is accepted and saved | R2-a | tests/01-families.test.ts |
| R2-b: invalid CNIC format is refused | R2-b | tests/01-families.test.ts |
| R3-a: 10-digit phone is refused | R3-a | tests/01-families.test.ts |
| R3-b: phone not starting with 03 is refused | R3-b | tests/01-families.test.ts |
| R3-c: 12-digit phone is refused | R3-c | tests/01-families.test.ts |
| R4-a: unknown area is refused | R4-a | tests/01-families.test.ts |
| R5-a: 0 members (just below 1) is refused | R5-a | tests/01-families.test.ts |
| R5-b: 1 member (at lower limit) is accepted | R5-b | tests/01-families.test.ts |
| R5-c: 20 members (at upper limit) is accepted | R5-c | tests/01-families.test.ts |
| R5-d: 21 members (just above 20) is refused | R5-d | tests/01-families.test.ts |
| R5-e: decimal members 2.5 is refused | R5-e | tests/01-families.test.ts |
| R6-a: income 0 (at lower limit) is accepted as eligible | R6-a | tests/01-families.test.ts |
| R6-b: negative income is refused | R6-b | tests/01-families.test.ts |
| R6-c: decimal income is refused | R6-c | tests/01-families.test.ts |
| R7-a: duplicate CNIC is refused and existing stays unchanged | R7-a | tests/01-families.test.ts |
| R8-a: exact 8,000 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b: 8,000.33 per person (just above 8,000) is review | R8-b | tests/01-families.test.ts |
| R8-c: exact 12,000 per person is review | R8-c | tests/01-families.test.ts |
| R8-d: 12,000.20 per person (just above 12,000) is not_eligible | R8-d | tests/01-families.test.ts |
| R9-a: maskCnic hides middle 7 digits | R9-a | tests/01-families.test.ts |
| R10-a: failed registration saves nothing | R10-a | tests/01-families.test.ts |

## 7. Risks
- Next.js hydration error if `localStorage` is read during server render: read `localStorage` only inside `useEffect` in a `"use client"` component.
- JavaScript floating-point inaccuracy or accidental rounding on `income / members`: compare `income <= members * 8000` and `income <= members * 12000` (or exact division without rounding).
- Two `createRationDesk()` instances sharing state if arrays/objects are kept at module scope: keep all state inside `createRationDesk()` and clone `saved` safely.
