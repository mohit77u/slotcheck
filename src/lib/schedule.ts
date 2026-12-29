import type { Lesson, Week } from "@/types/schedule";
export function minutes(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw Error("Invalid time");
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

export function check(end: string, start: string, walk: number) {
  if (!Number.isInteger(walk) || walk < 0) throw Error("Invalid walk");
  const gap = minutes(start) - minutes(end);
  if (gap < 0) return "Overlap " + -gap + " min";
  const spare = gap - walk;
  return (spare < 0 ? "Short " : "Spare ") + Math.abs(spare) + " min";
}

export function plan(items: Lesson[]) {
  let arrival = 0;
  return [...items]
    .sort((a, b) => minutes(a.start) - minutes(b.start))
    .map((item, i) => {
      const start = minutes(item.start),
        end = minutes(item.end);
      if (end <= start) throw Error("End time must be later than start.");
      if (!Number.isInteger(item.walk) || item.walk < 0 || item.walk > 1440)
        throw Error("Enter a walk of 0 to 1440 whole minutes.");
      const spare = i ? start - arrival - item.walk : 0;
      const delay = Math.max(0, -spare);
      const overlap = i > 0 && start < arrival;
      arrival = end + delay;
      return {
        ...item,
        spare,
        overlap,
        earliest: start + delay,
        finish: arrival,
      };
    });
}
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function parseWeek(text: string) {
  // One record per line. Quoted fields can contain commas and escaped quotes.
  const [header, ...lines] = text.trim().split(/\r?\n/);
  if (header !== "day,title,place,start,end,walk")
    throw Error("Use the exact header from the sample CSV.");
  const week: Week = days.map(() => []);
  if (!lines.length || lines.length > 500) throw Error("Import 1 to 500 rows.");
  lines.forEach((line, i) => {
    const fail = (msg: string) => {
      throw Error("Row " + (i + 2) + ": " + msg);
    };
    const fields = [];
    const field = /(?:"((?:[^"]|"")*)"|([^",]*)),/y;
    const row = line + ",";
    while (field.lastIndex < row.length) {
      const m = field.exec(row);
      if (!m) return fail("Check quotes and commas.");
      fields.push((m[1] ?? m[2]).replaceAll('""', '"').trim());
    }
    const [day, title, place, start, end, walk] = fields;
    if (fields.length !== 6 || !days.includes(day))
      fail("Use six fields and a day from Mon to Sun.");
    if (!title || title.length > 60 || place.length > 60)
      fail("Check name and location (60 characters max).");
    if (!/^\d+$/.test(walk)) fail("Walk must be whole minutes.");
    const item = { title, place, start, end, walk: Number(walk) };
    try {
      plan([item]);
    } catch (e) {
      fail((e as Error).message);
    }
    week[days.indexOf(day)].push(item);
  });
  return week;
}

// Keep the original sequence, even if moving a class past its successor.
export function optimize(list: Lesson[]) {
  const clock = (n: number) =>
    [Math.floor(n / 60), n % 60]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
  return plan(list).map(({ title, place, walk, earliest, finish }) => {
    if (finish >= 1440)
      throw Error(
        "This day cannot fit before midnight. Move a class to another day.",
      );
    return { title, place, walk, start: clock(earliest), end: clock(finish) };
  });
}
