import { minutes, type plan } from "@/lib/schedule";
export function Metrics({ rows }: { rows: ReturnType<typeof plan>[] }) {
  const all = rows.flat();
  const duration = all.reduce(
    (n, x) => n + minutes(x.end) - minutes(x.start),
    0,
  );
  const walking = rows
    .flatMap((list) => list.slice(1))
    .reduce((n, x) => n + x.walk, 0);
  const late = all.filter((x) => x.spare < 0);
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
      {Object.entries({
        "Class time": Math.floor(duration / 60) + "h " + (duration % 60) + "m",
        Walking: walking + " min",
        Delayed: late.length + " / " + all.length,
        "Max delay": late.reduce((n, x) => Math.max(n, -x.spare), 0) + " min",
      }).map(([name, val]) => (
        <div className="metric" key={name}>
          {name}
          <strong className="block text-2xl">{val}</strong>
        </div>
      ))}
    </div>
  );
}
