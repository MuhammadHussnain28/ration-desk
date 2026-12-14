# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
Ration Desk is a web app for a welfare desk in Karachi. Volunteers use it to register families, manage food stock, distribute monthly rations, and view monthly reports.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/`: UI pages and screens only (no business rule logic).
- `lib/`: Business rules and pure data logic only (`lib/ration-desk.ts`).
- `tests/`: Automated Vitest test files for every feature and rule.
- `specs/`: Feature documentation (`spec.md`, `plan.md`, `tasks.md`).

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Read `AGENTS.md` and the feature's `spec.md`, `plan.md`, and `tasks.md` before coding.
- Follow the strict order for every feature: spec first, then plan and tasks, then failing tests, then code.
- Work on only one task at a time from `tasks.md`, then stop so the developer can review and test it.

## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Keep all business rules inside `lib/ration-desk.ts`; no React, `localStorage`, or database code there.
- Write small, single-purpose functions with simple, clear names.
- Ask before installing any new package or deleting any file.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Write tests before implementation code, and verify new tests fail first.
- Give every acceptance criterion its own test named with its ID (e.g., `"R8-a: ..."`).
- Never delete a test, add `.skip` or `.only`, or change expected answers just to make a test pass.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- Use one branch per feature (`feature/01-families`, etc.) and merge only via a Pull Request.
- Never commit or push directly to `main`.
- Commit after completing each task using short, clear commit messages.

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Use only made-up names, CNICs, and phone numbers—never real people's data.
- Never show a full CNIC on screen; always mask it (`42101-*******-1`).
- Never commit secrets, passwords, or `.env.local` files to GitHub.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- `npm test` and `npm run build` both pass with no errors.
- The completed task is marked `[x]` in `tasks.md` and matches `spec.md`.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
