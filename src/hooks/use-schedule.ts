import { useEffect, useState } from "react";
import { days, plan } from "@/lib/schedule";
import type { Week } from "@/types/schedule";

const key = "slotcheck.week.v1";
const empty = (): Week => days.map(() => []);
export function useSchedule() {
  const [week, setWeek] = useState<Week>(empty);
  const [day, select] = useState(0);
  const [backup, remember] = useState<{ week: Week; day: number }>();
  const [notice, notify] = useState("");
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      setDark(localStorage.getItem("slotcheck.theme") === "dark");
      const saved = localStorage.getItem(key);
      const loaded: Week = saved ? JSON.parse(saved) : empty();
      if (!saved)
        loaded[0] = JSON.parse(
          localStorage.getItem("slotcheck.day.v1") ?? "[]",
        );
      if (!Array.isArray(loaded) || loaded.length !== 7) throw Error();
      loaded.forEach((list) => {
        if (
          !Array.isArray(list) ||
          list.some(
            (x) => typeof x.title !== "string" || typeof x.place !== "string",
          )
        )
          throw Error();
        plan(list);
      });
      setWeek(loaded);
    } catch {
      notify("Could not read saved week. Changes may replace previous data.");
    }
    setReady(true);
  }, []);
  function save(next: Week, index = day, undo = false) {
    next.forEach((list) => plan(list));
    remember(undo ? undefined : { week, day });
    setWeek(next);
    select(index);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      notify(undo ? "Change undone." : "Saved on this device.");
    } catch {
      notify("Storage unavailable. Changes only last until reload.");
    }
  }
  function toggle() {
    setDark(!dark);
    try {
      localStorage.setItem("slotcheck.theme", dark ? "light" : "dark");
    } catch {}
  }
  return {
    week,
    day,
    select,
    save,
    notice,
    notify,
    ready,
    dark,
    toggle,
    backup,
  };
}
