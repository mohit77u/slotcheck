const test = require("node:test");
const assert = require("node:assert/strict");
import { parseWeek as parse, plan, optimize } from "../src/lib/schedule";

const sample = require("node:fs").readFileSync(
  __dirname + "/../public/sample.csv",
  "utf8",
);
test("sample groups days and isolates delays", () => {
  const week = parse("\ufeff" + sample.replaceAll("\n", "\r\n"));
  assert.equal(week[1][0].place, "Studio, North");
  assert.deepEqual(
    week.map((d) => plan(d).filter((x) => x.spare < 0).length),
    [1, 0, 1, 0, 0, 0, 0],
  );
});
test("escaped quotes", () =>
  assert.equal(
    parse(sample.replace("Art", '"Art ""A"""'))[1][0].title,
    'Art "A"',
  ));
for (const value of [
  "Bad",
  "Mon,A,B,25:00,11:00,0",
  "Sun,A,B,09:00,10:00,-1",
  'Mon,"A,B,09:00,10:00,1',
])
  test("reject bad row " + value, () =>
    assert.throws(() => parse(sample + value), /Row 8/),
  );

test("optimization is stable and preserves duration and source", () => {
  const day = parse(sample)[0];
  const fixed = optimize(day);
  assert.equal(fixed[1].start, "10:12");
  assert.equal(fixed[1].end, "11:07");
  assert.deepEqual(optimize(fixed), fixed);
  assert.equal(day[1].start, "10:05");
});
test("reject impossible same-day optimization", () => {
  const day = parse(sample)[0];
  day[1].walk = 1440;
  assert.throws(() => optimize(day), /midnight/);
});
