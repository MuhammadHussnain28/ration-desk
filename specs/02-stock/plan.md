# Plan: Stock management and low-stock warnings

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `addStock`, `getStock`, and `getLowStockItems` inside `createRationDesk` in `lib/ration-desk.ts`, using isolated per-desk state and safe defensive copies. Also define package constants (`Small` and `Large`) cleanly for display on `/stock` and future reuse in Feature 3. Write all Vitest tests in `tests/02-stock.test.ts` first so they fail, then build the rules in `lib/ration-desk.ts` and the `/stock` client page with `localStorage` persistence and updated navigation links across pages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `addStock`, `getStock`, `getLowStockItems`, and `LOW_STOCK_LIMIT` / package amounts |
| tests/02-stock.test.ts | new | Automated Vitest tests for `R11-a` through `R15-a` |
| app/stock/page.tsx | new | Stock screen: add stock form, stock table with units, low-stock warning banner, Small & Large packages table, `localStorage` persistence |
| app/page.tsx | changed | Adds `/stock` link to home nav and available screens list |
| app/families/page.tsx | changed | Adds `/stock` link to top nav menu |

## 3. Data
Uses the existing `stock` object inside `StoredData` (persisted in `localStorage` via `getData()`):
```json
{
  "stock": { "flour": 50, "rice": 25, "sugar": 10, "oil": 20, "daal": 5 }
}
```
Package reference table (Rule R13):
- Small (1–4 members): `{ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }`
- Large (5+ members): `{ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }`

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock(item, quantity)` | `string`, `number` | `{ ok: true }` or `{ ok: false, error }` | R11, R12, R15 |
| `getStock()` | none | copy of `Record<Item, number>` | R11, R15 |
| `getLowStockItems()` | none | `Item[]` where quantity `< 20` | R14 |

## 5. Screens
- Top navigation bar on `/`, `/families`, and `/stock` linking all built pages.
- **Add Stock Form (`/stock`):** Item dropdown (`flour (kg)`, `rice (kg)`, `sugar (kg)`, `oil (litres)`, `daal (kg)`), quantity number input, **Add stock** button, and success/error message box.
- **Low-Stock Warning (`/stock`):** Clear warning banner listing every item currently below 20 (hidden when no items are low).
- **Current Stock Table (`/stock`):** Shows all 5 items, unit (`kg` or `litres`), current amount, and OK/Low indicator.
- **Ration Packages Reference (`/stock`):** Table showing Small (1–4 members) and Large (5+ members) amounts for each item.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: new desk starts all 5 items at 0 | R11-a | tests/02-stock.test.ts |
| R12-a: adding 50 rice succeeds | R12-a | tests/02-stock.test.ts |
| R12-b: adding 0 flour is refused and changes nothing | R12-b | tests/02-stock.test.ts |
| R12-c: adding -5 flour is refused and changes nothing | R12-c | tests/02-stock.test.ts |
| R12-d: adding 2.5 flour is refused and changes nothing | R12-d | tests/02-stock.test.ts |
| R12-e: unknown item salt is refused and changes nothing | R12-e | tests/02-stock.test.ts |
| R14-a: new desk lists all 5 items as low | R14-a | tests/02-stock.test.ts |
| R14-b: item at 19 (just below 20) is low | R14-b | tests/02-stock.test.ts |
| R14-c: items at 20 (at threshold) are not low | R14-c | tests/02-stock.test.ts |
| R15-a: refused negative add leaves oil at 15 | R15-a | tests/02-stock.test.ts |

## 7. Risks
- Calling `getStock()` and mutating the returned object outside could corrupt desk state if not cloned: always return `{ ...state.stock }`.
- Empty number input in `/stock` converting to `0` via `Number("")`: pass `NaN` when input is empty so validation rejects it cleanly.
- Loading corrupted or negative saved stock: clamp/validate saved stock numbers to non-negative integers on load.
