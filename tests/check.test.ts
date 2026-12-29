const test = require("node:test");
const assert = require("node:assert/strict");
import { check, plan } from "../src/lib/schedule";
for (const [end, start, walk, result] of [
  ["10:00", "10:05", 12, "Short 7 min"],
  ["10:00", "10:12", 12, "Spare 0 min"],
  ["10:10", "10:00", 2, "Overlap 10 min"],
  ["09:55", "10:10", 5, "Spare 10 min"],
] as const)
  test(result, () => assert.equal(check(end, start, walk), result));
test("invalid time", () =>
  assert.throws(() => check("24:00", "10:00", 2), /Invalid time/));
test("negative walk", () =>
  assert.throws(() => check("10:00", "10:00", -1), /Invalid walk/));

const a = { title: "A", place: "", start: "09:00", end: "10:00", walk: 30 };
const b = { title: "B", place: "", start: "10:05", end: "11:00", walk: 12 };
test("sort without mutating and ignore initial walk", () => {
  const input = [b, a];
  assert.deepEqual(
    plan(input).map((x) => x.spare),
    [0, -7],
  );
  assert.equal(input[0], b);
});
test("delay propagates through next transfer", () => {
  const last = plan([
    a,
    b,
    { title: "C", place: "", start: "11:10", end: "12:00", walk: 5 },
  ])[2];
  assert.equal(last.earliest, 672);
  assert.equal(last.finish, 722);
});
test("nested overlap preserves duration", () => {
  assert.equal(
    plan([
      a,
      { title: "C", place: "", start: "09:10", end: "09:20", walk: 0 },
    ])[1].finish,
    610,
  );
});
test("overnight suggestion stays above midnight", () => {
  assert.ok(plan([a, { ...b, walk: 900 }])[1].finish >= 1440);
});
test("reject zero duration", () =>
  assert.throws(() => plan([{ ...a, end: a.start }])));
test("allow empty schedule", () => assert.deepEqual(plan([]), []));
