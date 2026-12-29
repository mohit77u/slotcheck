const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawn } = require("node:child_process");
async function run() {
  const browser = await chromium.launch({
    channel: "chrome",
    chromiumSandbox: true,
  });
  const live = process.argv.includes("--live");
  const url = live
    ? "https://slotcheck-smoky.vercel.app/"
    : "http://127.0.0.1:38271";
  const server = live
    ? null
    : spawn("python3", [
        "-m",
        "http.server",
        "38271",
        "--bind",
        "127.0.0.1",
        "--directory",
        "out",
      ]);
  server?.stderr.resume();
  try {
    for (let i = 0; server && i < 40; i++) {
      if (server.exitCode !== null) throw Error("Server failed");
      try {
        if ((await fetch("http://127.0.0.1:38271")).ok) break;
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    for (const width of [360, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 860 } });
      page.setDefaultTimeout(18000);
      const errors = [];
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.status() + " " + r.url());
      });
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
      await page.goto(url);
      await page.getByText("Legacy", { exact: true }).waitFor();
      const download = page.waitForEvent("download");
      await page.getByText("Sample CSV", { exact: true }).click();
      const sample = await (await download).path();
      assert.equal(
        require("node:fs").readFileSync(sample, "utf8"),
        require("node:fs").readFileSync(
          path.join(__dirname, "../public/sample.csv"),
          "utf8",
        ),
      );
      await page.setInputFiles("#csv", {
        name: "invalid.csv",
        mimeType: "text/csv",
        buffer: Buffer.from("bad header"),
      });
      await page
        .getByRole("status")
        .filter({ hasText: "Import failed" })
        .waitFor();
      assert.ok(await page.getByText("Legacy", { exact: true }).isVisible());
      await page.setInputFiles("#csv", sample);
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
      await page.emulateMedia({ media: "screen" });
      // Saving a location edit must preserve priority for tied start times.
      await page.setInputFiles("#csv", {
        name: "tie.csv",
        mimeType: "text/csv",
        buffer: Buffer.from(
          "day,title,place,start,end,walk\nMon,Algebra,A,09:00,10:00,0\nMon,Biology,B,09:00,09:30,5",
        ),
      });
      await page.getByText("Algebra", { exact: true }).first().waitFor();
      await page
        .locator("#cards article")
        .first()
        .getByText("Edit", { exact: true })
        .click();
      await page.fill("[name=place]", "Hall C");
      await page.click("[type=submit]");
      await page
        .locator("#cards")
        .getByText("Hall C", { exact: false })
        .waitFor();
      assert.deepEqual(
        await page.locator("#cards article h2").allTextContents(),
        ["Algebra", "Biology"],
      );
      assert.deepEqual(errors, []);
      console.log(width, "passed");
    }
  } finally {
    server?.kill();
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
