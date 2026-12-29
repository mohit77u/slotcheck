# SlotCheck

Plan a campus week around actual walking times. A class ending at 10:00 and a lab starting at 10:05 look compatible until you add the 12-minute walk. SlotCheck flags the seven-minute delay and previews a 10:12 start, including its impact on later classes.

[Open the live planner](https://slotcheck-smoky.vercel.app/) · [Runnable releases](https://github.com/mohit77u/slotcheck/releases) · [CI results](https://github.com/mohit77u/slotcheck/actions) · [Sample CSV](public/sample.csv)

## Quick demo

Open the live planner in a fresh browser profile. Download **Sample CSV** and use **Import CSV**. Confirming an import replaces the saved week. Expect six classes and two delays. On Monday, **Optimize day** previews Physics lab moving from 10:05–11:00 to 10:12–11:07. Confirm, then use **Undo** to restore the original schedule. Choose Wednesday to see an overlapping class.

## Build with Codex

| Stage | Work and evidence |
|---|---|
| Understand | Identify a gap in ordinary timetables using the [campus fixture](public/sample.csv). Travel times are entered by the student. |
| Plan | Preserve duration and order, carry delays forward, and keep each weekday independent. Store schedules on the device. |
| Build | [Next.js migration](https://github.com/mohit77u/slotcheck/commit/64392e5) separates the UI, storage and [planner](src/lib/schedule.ts). |
| Test | [Unit and browser tests](tests) cover timing, malformed CSV, migration, optimization, editing and print layout. |
| Review | Reproduce and correct equal-start edits. See the regression record below. |
| Document | [Agent instructions](AGENTS.md), setup below and [chronological development notes](evidence.md). |
| Ship | [Live app](https://slotcheck-smoky.vercel.app/) and [versioned downloads](https://github.com/mohit77u/slotcheck/releases). |
| Automate | [CI](.github/workflows/tests.yml) checks pushes and pull requests. [Release automation](.github/workflows/release.yml) tests and packages tags. |

Codex assisted with planning, implementation, shell tests, Playwright MCP checks, Git history and release verification. The submission PDF contains session metadata and redacted chat records. It is kept separate from the public source.

## Bug reproduction and fixes

### SC-01 · Location edits changed the order of simultaneous classes

Reproduced on the original v2.0.0 deployment. Import this synthetic CSV, edit Algebra's location to Hall C and save without changing the time.

```csv
day,title,place,start,end,walk
Mon,Algebra,A,09:00,10:00,0
Mon,Biology,B,09:00,09:30,5
```

- **Expected** — Algebra stays first. Biology remains 65 minutes late.
- **Observed** — Biology moved first and Algebra became 30 minutes late.
- **Cause** — Saving removed the edited class and appended it. The time sort retained the changed order when start times matched.
- **Fix** — Replace the same-day entry in place. Cross-day moves still append to the destination.
- **Verify** — [Failing case](https://github.com/mohit77u/slotcheck/commit/7b412da) and [fix](https://github.com/mohit77u/slotcheck/commit/6a2a77f). Run the browser suite below to check the resulting order at both widths.

### Replay SC-01 before and after the fix

Start in a clone of the current repository on main. Use Node 24, npm, Python 3 and Google Chrome. Keep port 38271 free. The separate worktree leaves your current checkout unchanged.

**1. Reproduce on the historical commit.** Run in a POSIX shell.

```sh
git worktree add --detach ../slotcheck-sc01 7b412da
(cd ../slotcheck-sc01 && npm ci && npm run build && npm run browser)
```

The last command should exit with an assertion failure. The observed order must be Biology then Algebra, while the test expects Algebra then Biology. An installation error, timeout or other failure does not reproduce SC-01.

**2. Verify the fix.** The parentheses above keep your shell in the original repository. Run the same [Playwright test](tests/browser.cjs) on the current build and the live site.

```sh
npm ci
npm run build
npm run browser
npm run browser -- --live
```

Both runs should print `360 passed` and `1280 passed`. The test checks class order after a location edit. To verify the delay manually, reload the planner after saving Hall C and check that Biology still shows 65 minutes late.

[Verified release workflow for v2.0.1](https://github.com/mohit77u/slotcheck/actions/runs/52476595419)

### Earlier findings

- **Missing icon** — The first prototype requested a missing favicon on page load. [An inline icon fixed the 404](https://github.com/mohit77u/slotcheck/commit/6b05d4a). The current browser suite flags HTTP responses of 400 or higher.
- **Migration test** — The mobile edit test timed out because the old day selector no longer existed. Targeting the named day field restored coverage. This was a test issue.

## Try the planner locally

For the v2 ZIP, extract SlotCheck.zip and run the following inside the extracted directory with Python 3 installed.

    python3 -m http.server 3000 --bind 127.0.0.1

Open http://127.0.0.1:3000 in Chrome. Choose Sample CSV, then Import CSV. Six classes and two delayed arrivals should appear. Select Monday, preview Optimize day, confirm and try Undo.

- Drag a class in Weekly timetable or use Edit and change Day. Review walking times after every move. The first walk each day is ignored.
- Optimization keeps order and duration, only shifts later and refuses midnight overflow. Use it for flexible classes. It cannot change an institutional timetable.
- Print / PDF prints the weekly summary and classes. Choose Save as PDF in the browser.
- Import replaces the week after confirmation. Use the sample header, Mon through Sun, 24-hour HH:MM times, integer walks and one record per line. Quote fields containing commas. Maximum 500 records and 250 KB.
- The schedule stays in browser storage. Existing v1 keys are read on the same origin. A different domain, port, browser profile or file URL has separate storage. Undo lasts one change until reload.

## Development

Use Node 24 and npm. Run npm ci and npm run dev. For a production preview run npm run build and npm run preview. Next.js generates the static site in out/. Vercel can import this repository with the Next.js preset. No secrets or database required.

| Path | Responsibility |
|---|---|
| src/app | App Router, metadata, Tailwind v4 theme and print styles |
| src/components | React planner, metrics, class editor and shadcn/ui button |
| src/hooks | Client storage, theme and undo |
| src/lib | Pure scheduling, CSV validation and optimization |
| src/types | Shared Lesson and Week types |
| public | Synthetic CSV fixture |
| tests | TypeScript unit and Playwright browser checks |

Strict TypeScript shares schedule types across the editor and algorithm. The static export keeps the planner usable without a backend. The shadcn/ui button uses Radix Slot with local theme tokens. Its MIT notice is in SHADCN-LICENSE.md.

## Verification

    npm run typecheck
    npm test
    npm run build
    npm run browser

To repeat the same checks against the public deployment, run `npm run browser -- --live`. The tests use isolated Chrome contexts and synthetic data.

The browser test uses installed Google Chrome, Python 3 and loopback port 38271. It seeds a synthetic legacy schedule and checks the production export at 360 and 1280 pixels. GitHub Actions runs these checks on push and pull request. Version tags also build a release archive.

## Development evidence

See evidence.md for project decisions and limitations. With Python ReportLab installed, python3 pack.py generates a local summary of the current Git history, evidence log and test counts. It does not export session transcripts. Review private records separately before sharing.
