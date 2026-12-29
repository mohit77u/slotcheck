# Initial development log
2026-12-29 • Codex • shell, file creation and Node testing
- Understand: students may have insufficient walking time even when classes do not overlap. This is a hypothesis awaiting user feedback.
- Plan: first compare two same-day slots locally. Later validate multi-class input.
- Build: check.js and a local browser form. No schedule uploads.
- Test: six synthetic cases passed. See test-results.txt. Browser interaction unverified.
- Document: README includes setup and limitations.
- Pending: review, shipping and automation. Model, effort and token counts unavailable in this log. This is not the full evidence pack.

## 2026-12-29 browser verification
Playwright MCP via stdio, isolated headless Chrome, localhost. At 360 and 1280 px, browser_evaluate dispatched input events. For each width the default shortfall, exact fit, overlap, negative walk, empty walk, restored valid walk and surplus passed (14/14). First navigation requested missing favicon.ico (404). Added inline empty icon and verified no favicon request on fresh navigation. Node tests rerun 6/6 passed.

## 2026-12-29 day planner
Expanded the prototype to a sorted day with manually entered walks and local browser storage. Chose a forward pass to retain class lengths and show cumulative delay. Reviewed nested conflicts and midnight overflow with regression cases.
Node 24 passed 12/12 tests. Playwright MCP browser_evaluate at 360 and 1280 px verified example delay, editing, deletion, invalid end time, creation, persistence after navigation and no horizontal page overflow. Used synthetic classes and isolated Chrome. No real device test.

## Weekly planner · 2026-12-29
- Understand and plan. A single-day schedule cannot isolate travel between weekdays. Use seven independent lists and a strict CSV schema.
- Build. Added weekday navigation, orange delay bars, CSV validation before replacement and legacy Monday fallback.
- Test and review. Node 24 passed 18 tests. Playwright MCP simulated file selection and confirmation responses at 360 and 1280 px. Both showed six classes and two delays after reload. Wednesday suggested 15:35. Malformed row 8 and cancel preserved stored data. No horizontal overflow.
- Document. README and sample.csv contain synthetic examples.
- Ship. Local prototype only. Public release pending.
- Automate. Added GitHub Actions workflow for push and PR. Hosted run pending.
- Codex capabilities used include shell execution, Git, Node and browser MCP. Full transcript, per-session timing, model, reasoning effort and token records are not included. Verify before submission.

## Dashboard release · 2026-12-29
- Understand. The target is a student comparing trips between campus buildings. User interviews remain pending. Test fixture Mon has a 5-minute gap and a 12-minute walk.
- Plan. Keep data local. Preserve class order and durations. Optimize only flexible schedules with an explicit preview and undo. A day selector supports touch and keyboard alongside dragging.
- Build. Added weekly totals, move between days, print view, dark theme and optimization.
- Test. 20 Node tests passed. Playwright Chrome at 360 and 1280 px passed CSV import, optimization, undo, theme reload, day changes and print layout. Extracted PDF text includes six classes and two delays.
- Review. Checked that fixes preserve duration, repeat without further changes and reject midnight overflow. Reordering retains manually entered walks, so users must review them.
- Document. README includes setup, validation, data assumptions and controls.
- Ship. Local static archive. Public repository and hosted release pending.
- Automate. GitHub workflow configured for pushes and pull requests. No hosted run verified.
- Session metadata recovered after initial notes. One observed model and effort configuration. No intentional switching claimed.

## Public repository
Published main with GitHub noreply metadata. GitHub Actions run 52470238831 passed for 9aa1c98. Earlier local-only status reports above are historical.

## Next.js migration · 2026-12-29
- Goal. Isolate schedule calculations from UI and persistence, keep v1 storage readable and produce a static release.
- Build. Next.js App Router, React, strict TypeScript, Tailwind v4, Radix-based shadcn/ui Button and isolated client storage hook. No backend or external schedule processing.
- Review. The previous Playwright script timed out on the retired #target selector. Updated the test to select the named day field. Kept the 20 original algorithm cases and added a synthetic legacy storage check.
- Verification. npm run typecheck, npm test (20 passed), npm run build and npm run browser passed locally. Chrome widths 360 and 1280 checked legacy reading, CSV, optimization, undo, theme reload, moving classes and print visibility.
- Release change. Next.js assets require HTTP. A v2 archive needs a static server such as Python http.server. Separate origins do not share schedules.

## Release audit · 2026-12-29
- Ship. Public planner at https://slotcheck-smoky.vercel.app/ and GitHub repository at https://github.com/mohit77u/slotcheck. The early pending entries are historical.
- Review. Production Chrome reproduced SC-01. Editing only the location of the first of two simultaneous classes reversed their order. The test commit 7b412da records the failing case.
- Fix. Replace same-day edits at their original position. Preserve cross-day moves. README includes the synthetic fixture, expected delay and actual result.
- Verification. TypeScript, 20 unit tests, static build and local Chrome checks passed at 360 and 1280 px. The expanded browser test checks sample downloads, invalid CSV preservation and tied starts. Use npm run browser -- --live for production.
