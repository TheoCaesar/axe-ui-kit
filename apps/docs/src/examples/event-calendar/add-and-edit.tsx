import { getToday, type CalendarEventInput } from "@nexa-ui/core";
import {
  Button,
  DatePicker,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  EventCalendar,
  Input,
  TimePicker,
} from "@nexa-ui/react";
import { useState, type FormEvent } from "react";

const today = getToday();
const START: readonly CalendarEventInput[] = [
  { value: "sync", title: "Design sync", start: `${today}T10:00` },
  { value: "lunch", title: "Lunch", start: `${today}T12:30`, color: "warning" },
];

export default function AddAndEdit() {
  const [events, setEvents] = useState(START);
  /** The event in the form. A new one has no `value` yet. */
  const [draft, setDraft] = useState<CalendarEventInput | null>(null);
  const [last, setLast] = useState("Press an empty place, an event, or “Add event”.");

  const [date = "", time = null] = draft?.start.split("T") ?? [];
  const change = (part: Partial<CalendarEventInput>) => setDraft(draft && { ...draft, ...part });

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const saved = { ...draft, title: draft.title || "No title" };
    if (saved.value) setEvents(events.map((old) => (old.value === saved.value ? saved : old)));
    else setEvents([...events, { ...saved, value: crypto.randomUUID() }]);
    setLast(`Saved “${saved.title}”.`);
    setDraft(null);
  };
  const remove = () => {
    setEvents(events.filter((old) => old.value !== draft?.value));
    setLast(`Deleted “${draft?.title}”.`);
    setDraft(null);
  };

  return (
    <div className="demo-stack">
      <EventCalendar
        defaultView="week"
        height="24rem"
        events={events}
        onAddEvent={({ start }) => setDraft({ value: "", title: "", start, color: "success" })}
        onEventPress={setDraft}
      />
      <span role="status">{last}</span>

      <Dialog open={draft !== null} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent size="sm">
          <DialogTitle>{draft?.value ? "Edit event" : "New event"}</DialogTitle>
          <DialogBody>
            <form id="event-form" onSubmit={save} style={{ display: "grid", gap: "1rem" }}>
              <Input
                label="Title"
                fullWidth
                value={draft?.title ?? ""}
                onChange={(event) => change({ title: event.target.value })}
              />
              <DatePicker
                label="Date"
                fullWidth
                value={date}
                onValueChange={(next) => next && change({ start: time ? `${next}T${time}` : next })}
              />
              <TimePicker
                label="Time"
                helperText="Leave empty for the whole day"
                fullWidth
                clearable
                step={15}
                value={time}
                onValueChange={(next) => change({ start: next ? `${date}T${next}` : date })}
              />
            </form>
          </DialogBody>
          <DialogFooter>
            {draft?.value && (
              <Button variant="ghost" color="danger" onClick={remove}>
                Delete
              </Button>
            )}
            <DialogClose>Cancel</DialogClose>
            <Button type="submit" form="event-form">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
