const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawn } = require("node:child_process");
async function run() {
  const browser = await chromium.launch({
    channel: "chrome",
    chromiumSandbox: true,
  });
  const server = spawn("python3", [
    "-m",
    "http.server",
    "38271",
    "--bind",
    "127.0.0.1",
    "--directory",
    "out",
  ]);
  server.stderr.resume();
  try {
    for (let i = 0; i < 40; i++) {
      if (server.exitCode !== null) throw Error("Server failed");
      try {
        if ((await fetch("http://127.0.0.1:38271")).ok) break;
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    for (const width of [360, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 860 } });
      page.setDefaultTimeout(7500);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("dialog", (d) => d.accept());
      await page.addInitScript(() => {
        if (!localStorage.getItem("slotcheck.week.v1"))
          localStorage.setItem(
            "slotcheck.day.v1",
            JSON.stringify([
              {
                title: "Legacy",
                place: "Hall",
                walk: 0,
                start: "08:00",
                end: "09:00",
              },
            ]),
          );
      });
      await page.goto("http://127.0.0.1:38271");
      await page.getByText("Legacy", { exact: true }).waitFor();
      await page.setInputFiles(
        "#csv",
        path.join(__dirname, "../public/sample.csv"),
      );
      await page.waitForSelector("#cards .late");
      await page.click("#fix");
      assert.equal(await page.locator("#cards .late").count(), 0);
      await page.click("#undo");
      await page.click("#theme");
      await page.reload();
      await page.waitForSelector(".shell.dark");
      await page.click("summary");
      const first = "#grid section:first-child button";
      const last = "#grid section:last-child";
      if (width === 1280) await page.dragAndDrop(first, last);
      else {
        await page.locator(first).first().click();
        await page.selectOption("select[name=day]", "6");
        await page.click("[type=submit]");
      }
      assert.match(await page.innerText(last), /Calculus/);
      await page.click("#undo");
      await page.waitForSelector("#cards .late");
      assert.match(await page.innerText("main"), /2 \/ 6/);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      await page.emulateMedia({ media: "print" });
      assert.ok(await page.isVisible("#printout"));
      assert.ok(!(await page.isVisible("form")));
      if (width === 1280)
        await page.pdf({ path: "sample-week.pdf", format: "A4" });
      assert.deepEqual(errors, []);
      console.log(width, "passed");
    }
  } finally {
    server.kill();
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
