# Tasks: Stock management and low-stock warnings

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11–R15): Write failing tests for all 10 acceptance criteria (`R11-a` to `R15-a`) | Files: `tests/02-stock.test.ts` | Done when: `npm test` runs and the 10 new tests fail with `"Not built yet"`
- [ ] 2 (R11–R15): Implement `addStock`, `getStock`, and `getLowStockItems` in `lib/ration-desk.ts` | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/02-stock.test.ts` and `tests/01-families.test.ts` pass
- [ ] 3 (R11–R15): Build `/stock` screen (form, stock table, low-stock warning, packages table, `localStorage`) and update nav links | Files: `app/stock/page.tsx`, `app/page.tsx`, `app/families/page.tsx` | Done when: adding stock updates table/warnings and persists after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
