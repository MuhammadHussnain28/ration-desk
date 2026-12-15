# Tasks: Ration distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16–R21): Write failing tests for all 9 acceptance criteria (`R16-a` to `R21-a`) | Files: `tests/03-distribution.test.ts` | Done when: `npm test` runs and the 9 new tests fail with `"Not built yet"`
- [x] 2 (R16–R21): Implement `distribute(cnic, date)` and distribution persistence in `lib/ration-desk.ts` | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/03-distribution.test.ts` and earlier tests pass
- [x] 3 (R16–R21): Build `/distribute` screen (CNIC + today date form, slip card, refusal banner, live stock & low-stock warning, `localStorage`) and update nav links | Files: `app/distribute/page.tsx`, `app/page.tsx`, `app/families/page.tsx`, `app/stock/page.tsx` | Done when: full ration flow works in browser and persists on refresh
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
