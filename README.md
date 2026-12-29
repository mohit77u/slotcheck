# SlotCheck

Plan a campus week around actual walking times. A class ending at 10:00 and a lab starting at 10:05 look compatible until you add the 12-minute walk. SlotCheck flags the seven-minute delay and previews a 10:12 start, including its impact on later classes.

[Runnable releases](https://github.com/mohit77u/slotcheck/releases) · [CI results](https://github.com/mohit77u/slotcheck/actions) · [Sample CSV](public/sample.csv)

## Try the planner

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

The browser test uses installed Google Chrome, Python 3 and loopback port 38271. It seeds a synthetic legacy schedule and checks the production export at 360 and 1280 pixels. GitHub Actions runs these checks on push and pull request. Version tags also build a release archive.

## Development evidence

See evidence.md for project decisions and limitations. With Python ReportLab installed, python3 pack.py generates a local summary of the current Git history, evidence log and test counts. It does not export session transcripts. Review private records separately before sharing.
