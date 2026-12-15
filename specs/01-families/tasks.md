# Tasks: Families registration and eligibility

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1–R10): Write failing tests for all 22 acceptance criteria (`R1-a` to `R10-a`) | Files: `tests/01-families.test.ts` | Done when: `npm test` runs and the new tests fail with `"Not built yet"`
- [x] 2 (R9): Implement `maskCnic` and isolated `createRationDesk(saved?)` / `getData()` state container | Files: `lib/ration-desk.ts` | Done when: `R9-a` passes
- [x] 3 (R1–R7, R10): Implement input trimming, validation checks, duplicate CNIC guard, and `getFamily` | Files: `lib/ration-desk.ts` | Done when: tests `R1-a` to `R7-a` and `R10-a` pass
- [x] 4 (R8): Implement exact income-per-person eligibility (`eligible`, `review`, `not_eligible`) | Files: `lib/ration-desk.ts` | Done when: all 22 tests in `tests/01-families.test.ts` pass
- [ ] 5 (R1–R10): Build `/families` screen with form, masked CNIC list, navigation menu, and `localStorage` persistence | Files: `app/families/page.tsx`, `app/page.tsx` | Done when: registering works in browser and data persists after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
