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
