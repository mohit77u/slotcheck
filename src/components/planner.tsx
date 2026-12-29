"use client";
import { useState, useRef } from "react";
import { CalendarDays, Moon, Sun, Undo2, Printer, Upload } from "lucide-react";
import { Metrics } from "./metrics";
import { Button } from "./ui/button";
import { LessonForm } from "./lesson-form";
import { useSchedule } from "@/hooks/use-schedule";
import { days, plan, parseWeek, minutes, optimize } from "@/lib/schedule";
import type { Lesson, Week } from "@/types/schedule";
const clock = (value: number) =>
  [Math.floor(value / 60), value % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
export default function Planner() {
  const {
    week,
    day,
    select,
    save,
    ready,
    dark,
    toggle,
    backup,
    notice,
    notify,
  } = useSchedule();
  const [editing, edit] = useState<Lesson>();
  const [revision, reset] = useState(0);
  const file = useRef<HTMLInputElement>(null);
  const drag = useRef<Lesson | null>(null);
  const sorted = week.map((list) =>
    [...list].sort((a, b) => minutes(a.start) - minutes(b.start)),
  );
  const rows = sorted.map(plan);
  const today = rows[day];
  function clear() {
    edit(undefined);
    reset((n) => n + 1);
  }
  function commit(next: Week, dest = day, undo = false) {
    try {
      save(next, dest, undo);
      clear();
    } catch (e) {
      alert((e as Error).message);
    }
  }
  function replace(list: Lesson[]) {
    commit(week.map((old, i) => (i === day ? list : old)));
  }
  function move(source: Lesson | undefined, item: Lesson, dest: number) {
    // Stable start-time sorting uses list order to break ties.
    if (source && week[dest].includes(source)) {
      const next = [...week];
      next[dest] = week[dest].map((lesson) =>
        lesson === source ? item : lesson,
      );
      commit(next, dest);
      return;
    }
    const next = week.map((list) => list.filter((x) => x !== source));
    next[dest].push(item);
    commit(next, dest);
  }
  function open(i: number, item: Lesson) {
    select(i);
    edit(item);
    reset((n) => n + 1);
    requestAnimationFrame(() =>
      document.querySelector<HTMLInputElement>("[name=title]")?.focus(),
    );
  }
  function fix() {
    try {
      const next = optimize(sorted[day]);
      const changes = next
        .map((x, i) =>
          x.start === today[i].start
            ? ""
            : x.title + " → " + x.start + "–" + x.end,
        )
        .filter(Boolean);
      if (
        confirm(
          "Shift flexible classes on " + days[day] + "?\n" + changes.join("\n"),
        )
      )
        replace(next);
    } catch (e) {
      notify((e as Error).message);
    }
  }
  if (!ready) return <p className="p-8">Loading your week…</p>;
  return (
    <div className={dark ? "shell dark" : "shell"}>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
        <header className="flex justify-between items-center border-b pb-5">
          <b className="flex gap-2 items-center text-xl">
            <CalendarDays />
            SlotCheck
          </b>
          <Button id="theme" variant="outline" onClick={toggle}>
            {dark ? <Sun /> : <Moon />}
            {dark ? "Light" : "Dark"} mode
          </Button>
        </header>
        <h1 className="mt-8 text-4xl sm:text-6xl font-bold tracking-tight">
          Plan your week
        </h1>
        <p className="mt-2">
          Check the walk between classes before you commit to a timetable.
        </p>
        <Metrics rows={rows} />
        <div className="screen">
          <nav className="flex gap-2 flex-wrap items-center">
            <Button onClick={() => window.print()} variant="outline">
              <Printer />
              Print / PDF
            </Button>
            <Button
              variant="outline"
              disabled={!backup}
              id="undo"
              onClick={() => backup && commit(backup.week, backup.day, true)}
            >
              <Undo2 />
              Undo
            </Button>
            <Button onClick={() => file.current?.click()}>
              <Upload />
              Import CSV
            </Button>
            <a href="/sample.csv" download className="underline text-sm">
              Sample CSV
            </a>
            <input
              type="file"
              hidden
              id="csv"
              ref={file}
              accept=".csv"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  if (f.size > 250000) throw Error("Max CSV size is 250 KB.");
                  const next = parseWeek(await f.text());
                  if (
                    confirm(
                      "Replace the entire week with " +
                        next.flat().length +
                        " classes?",
                    )
                  )
                    commit(
                      next,
                      next.findIndex((x) => x.length),
                    );
                } catch (err) {
                  notify("Import failed. " + (err as Error).message);
                }
              }}
            />
          </nav>
          <p role="status" className="text-sm my-2">
            {notice}
          </p>
          <div id="week" className="grid grid-cols-7 gap-1 sm:gap-3">
            {rows.map((list, i) => {
              const count = list.filter((r) => r.spare < 0).length;
              return (
                <button
                  key={i}
                  aria-pressed={day === i}
                  onClick={() => {
                    select(i);
                    clear();
                  }}
                >
                  {days[i]}
                  <b className="block text-xl">{list.length}</b>
                  <span className="block bg-stone-300 h-1.5 my-2 rounded-full overflow-hidden">
                    <span
                      className="block h-full bg-orange-400"
                      style={{
                        width: (count / (list.length || 1)) * 100 + "%",
                      }}
                    />
                  </span>
                  {count ? count + " late" : list.length ? "Clear" : "—"}
                </button>
              );
            })}
          </div>
          <details className="my-5">
            <summary className="font-semibold cursor-pointer">
              Weekly timetable · drag a class to another day
            </summary>
            <div
              id="grid"
              className="grid grid-cols-2 md:grid-cols-7 gap-2 mt-3"
            >
              {sorted.map((list, i) => (
                <section
                  className="rounded-xl bg-teal-700/10 p-2 min-h-24"
                  key={i}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const item = drag.current;
                    if (item && !list.includes(item)) move(item, item, i);
                    drag.current = null;
                  }}
                >
                  {days[i]}
                  {list.map((item, j) => (
                    <button
                      className={"chip " + (rows[i][j].spare < 0 ? "late" : "")}
                      draggable
                      key={j}
                      onClick={() => open(i, item)}
                      onDragStart={(e) => {
                        drag.current = item;
                        e.dataTransfer.setData("text/plain", item.title);
                      }}
                      onDragEnd={() => (drag.current = null)}
                    >
                      {item.title}
                      <small className="block">
                        {item.start}–{item.end}
                      </small>
                    </button>
                  ))}
                </section>
              ))}
            </div>
          </details>
          <div className="grid gap-5 md:grid-cols-[1.6fr_1fr] items-start">
            <section id="cards" className="min-w-0">
              <h2>
                {days[day]} · {today.length} scheduled
              </h2>
              {!today.length && (
                <p className="panel my-3">
                  Add a class or load a sample day to see travel conflicts.
                </p>
              )}
              {today.map((r, i) => (
                <article
                  key={i}
                  className={"panel my-3 " + (r.spare < 0 ? "late" : "")}
                >
                  <span>
                    {r.start} – {r.end}
                  </span>
                  <h2>{r.title}</h2>
                  {r.place}
                  <p className="font-semibold my-2">
                    {i === 0
                      ? "First class"
                      : r.spare >= 0
                        ? r.walk + " min walk · " + r.spare + " min spare"
                        : (r.overlap ? "Time conflict" : "Walk too long") +
                          " · " +
                          -r.spare +
                          " min late · " +
                          (r.finish >= 1440
                            ? "Cannot fit today"
                            : "Try " +
                              clock(r.earliest) +
                              " – " +
                              clock(r.finish))}
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => open(day, sorted[day][i])}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() =>
                      replace(sorted[day].filter((_, j) => i !== j))
                    }
                  >
                    Remove
                  </Button>
                </article>
              ))}
              <div className="flex flex-wrap gap-2">
                <Button
                  id="fix"
                  disabled={!today.some((r) => r.spare < 0)}
                  onClick={fix}
                >
                  Optimize day
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (!today.length || confirm("Replace this day?"))
                      replace([
                        {
                          title: "Calculus",
                          place: "East hall",
                          start: "09:00",
                          end: "10:00",
                          walk: 0,
                        },
                        {
                          title: "Physics lab",
                          place: "West wing",
                          start: "10:05",
                          end: "11:00",
                          walk: 12,
                        },
                        {
                          title: "Design studio",
                          place: "Arts block",
                          start: "11:30",
                          end: "12:30",
                          walk: 8,
                        },
                      ]);
                  }}
                >
                  Load day example
                </Button>
                <Button
                  variant="ghost"
                  onClick={() =>
                    confirm("Clear " + days[day] + "?") && replace([])
                  }
                >
                  Clear day
                </Button>
              </div>
            </section>
            <LessonForm
              key={revision}
              day={day}
              item={editing}
              submit={(x, d) => move(editing, x, d)}
              cancel={clear}
            />
          </div>
        </div>
        <div id="printout">
          {rows.map((list, i) =>
            list.length ? (
              <section key={i}>
                <h2>{days[i]}</h2>
                {list.map((r, j) => (
                  <p key={j}>
                    {r.start} – {r.end} {r.title} · {r.place}{" "}
                    {j > 0 && " · walk " + r.walk + " min"}{" "}
                    {r.spare < 0 && " · late " + -r.spare + " min"}
                  </p>
                ))}
              </section>
            ) : null,
          )}
        </div>
      </main>
    </div>
  );
}
