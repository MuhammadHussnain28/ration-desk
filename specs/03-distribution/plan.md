# Plan: Ration distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `distribute(cnic, date)` inside `lib/ration-desk.ts` with pure calendar-date validation, eligibility/monthly/stock checks in strict order, atomic stock deduction, and sequential slip generation. Write all 9 Vitest acceptance tests in `tests/03-distribution.test.ts` first so they fail, then implement `lib/ration-desk.ts`, and finally build the `/distribute` client page with live stock + low-stock warning, slip display, and `localStorage` persistence.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `distribute(cnic, date)` and typed `DistributionRecord` persistence |
| tests/03-distribution.test.ts | new | Automated Vitest tests for `R16-a` through `R21-a` |
| app/distribute/page.tsx | new | Distribution screen: CNIC + date form, slip card, refusal message, live stock + low-stock banner, `localStorage` |
| app/page.tsx | changed | Adds `/distribute` link to nav and screens list |
| app/families/page.tsx | changed | Adds `/distribute` link to top nav |
| app/stock/page.tsx | changed | Adds `/distribute` link to top nav |

## 3. Data
`StoredData.distributions` records each completed ration:
```json
{
  "slip": "SLIP-001",
  "cnic": "42101-1111111-1",
  "date": "2026-12-14",
  "month": "2026-12",
  "area": "Orangi",
  "packageSize": "small",
  "package": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 }
}
```
`lastSlipNumber` increments by 1 only when a distribution succeeds.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | `string`, `"YYYY-MM-DD"` | `{ ok: true, slip, package }` or `{ ok: false, error }` | R16, R17, R18, R19, R20, R21 |

## 5. Screens
- Top navigation bar on all pages includes Home (`/`), Families (`/families`), Stock (`/stock`), and Distribute (`/distribute`).
- **Distribution Form (`/distribute`):** CNIC input, Date input (defaults to today's date inside `useEffect`), **Give ration** button.
- **Slip Card (on success):** Displays slip number, family name, masked CNIC (`maskCnic`), area, date, package size (`Small` or `Large`), and all 5 item amounts.
- **Error Banner (on refusal):** Shows simple clear refusal reason (invalid date, not registered, not eligible / review, already received this month, or insufficient stock).
- **Live Stock Summary & Low-Stock Warning (`/distribute`):** Updates immediately after each ration and persists via `localStorage`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: review family is refused and changes nothing | R16-a | tests/03-distribution.test.ts |
| R16-b: not_eligible family is refused and changes nothing | R16-b | tests/03-distribution.test.ts |
| R17-a: unregistered CNIC is refused and changes nothing | R17-a | tests/03-distribution.test.ts |
| R18-a: second ration in same calendar month is refused | R18-a | tests/03-distribution.test.ts |
| R18-b: ration on Dec 31 then Jan 1 is allowed | R18-b | tests/03-distribution.test.ts |
| R19-a: family of 4 gets Small package and exact stock hits 0 | R19-a | tests/03-distribution.test.ts |
| R19-b: insufficient oil for Large package refuses and leaves all stock intact | R19-b | tests/03-distribution.test.ts |
| R20-a: family of 5 reduces stock by Large package amounts | R20-a | tests/03-distribution.test.ts |
| R21-a: slip numbers increment sequentially and ignore refused attempts | R21-a | tests/03-distribution.test.ts |

## 7. Risks
- Calendar date edge cases like `"2026-02-30"` or `"2026-13-01"`: validate month/day calendar bounds explicitly instead of trusting loose regex alone.
- Hydration mismatch if `new Date()` is evaluated during SSR: initialize default date string inside `useEffect`.
- Refusing midway after partially deducting stock: validate ALL 5 items before deducting any stock.
