import { Button } from "./ui/button";
import { days } from "@/lib/schedule";
import type { Lesson } from "@/types/schedule";
export function LessonForm({
  item,
  day,
  submit,
  cancel,
}: {
  item?: Lesson;
  day: number;
  submit: (item: Lesson, dest: number) => void;
  cancel: () => void;
}) {
  return (
    <form
      id="editor"
      className="panel grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const read = (key: string) => String(data.get(key)).trim();
        submit(
          {
            title: read("title"),
            place: read("place"),
            start: read("start"),
            end: read("end"),
            walk: Number(read("walk")),
          },
          Number(read("day")),
        );
      }}
    >
      <h2>{item ? "Edit class" : "Add a class"}</h2>
      <label>
        Day
        <select name="day" defaultValue={day}>
          {days.map((d, i) => (
            <option key={d} value={i}>
              {d}
            </option>
          ))}
        </select>
      </label>
      <label>
        Class name
        <input
          name="title"
          defaultValue={item?.title}
          placeholder="Design studio"
          maxLength={60}
          required
          pattern=".*\S.*"
        />
      </label>
      <label>
        Location
        <input
          name="place"
          defaultValue={item?.place}
          placeholder="North block"
          maxLength={60}
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label>
          Starts
          <input type="time" name="start" defaultValue={item?.start} required />
        </label>
        <label>
          Ends
          <input name="end" type="time" defaultValue={item?.end} required />
        </label>
      </div>
      <label>
        Walk from previous class (min)
        <input
          name="walk"
          type="number"
          required
          min={0}
          max={1440}
          defaultValue={item?.walk ?? 0}
        />
      </label>
      <small>
        The first walk is ignored. Review walks after moving classes.
      </small>
      <Button type="submit">{item ? "Save changes" : "Add class"}</Button>
      {item && (
        <Button type="button" variant="outline" onClick={cancel}>
          Cancel edit
        </Button>
      )}
    </form>
  );
}
