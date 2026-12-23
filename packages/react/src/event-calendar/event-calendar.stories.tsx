import type { CalendarEventInput, EventCalendarMove } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type FormEvent } from "react";
import { Button } from "../button/button";
import { DatePicker } from "../date-picker/date-picker";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTitle } from "../dialog/dialog";
import { Input } from "../input/input";
import { Switch } from "../switch/switch";
import { TimePicker } from "../time-picker/time-picker";
import { EventCalendar } from "./event-calendar";

const now = "2026-12-23T14:20";
const events: readonly CalendarEventInput[] = [
  {
    value: "standup-1",
    title: "Monday standup",
    start: "2026-12-21T09:00",
    end: "2026-12-21T09:30",
    color: "neutral",
  },
  {
    value: "planning",
    title: "Content planning",
    start: "2026-12-21T11:00",
    end: "2026-12-21T12:30",
    color: "info",
  },
  { value: "review", title: "Design review", start: "2026-12-22T10:30", end: "2026-12-22T12:00" },
  { value: "deep", title: "Deep work", start: "2026-12-23T09:00", end: "2026-12-23T11:00", color: "info" },
  {
    value: "one",
    title: "One-to-one with Ada",
    start: "2026-12-23T10:00",
    end: "2026-12-23T10:30",
    color: "danger",
    description: "Room 4",
  },
  { value: "sync", title: "Design sync", start: "2026-12-23T10:30", end: "2026-12-23T11:30" },
  { value: "lunch", title: "Lunch", start: "2026-12-23T12:30", end: "2026-12-23T13:15", color: "warning" },
  {
    value: "demo",
    title: "Product demo",
    start: "2026-12-23T15:00",
    end: "2026-12-23T16:30",
    color: "success",
    description: "Show the new calendar to the customer",
  },
  { value: "holiday", title: "Winter holiday", start: "2026-12-24", end: "2026-12-28", color: "success" },
  {
    value: "release",
    title: "Release night",
    start: "2026-12-29T22:00",
    end: "2026-12-30T02:00",
    color: "danger",
  },
  { value: "offsite", title: "Offsite", start: "2026-12-09", end: "2026-12-11", color: "warning" },
  { value: "coffee", title: "Coffee with Sam", start: "2026-12-10T09:30", color: "neutral" },
  { value: "invoices", title: "Send the invoices", start: "2026-12-01", color: "neutral" },
];

/** For the examples where you change something. */
const few: readonly CalendarEventInput[] = [
  { value: "standup", title: "Standup", start: "2026-12-21T09:00", color: "neutral" },
  { value: "sync", title: "Design sync", start: "2026-12-22T10:00" },
  { value: "lunch", title: "Lunch with Ada", start: "2026-12-23T12:00", color: "warning" },
  { value: "demo", title: "Product demo", start: "2026-12-24T14:00", color: "success" },
];
const extra: Record<string, { icon: string; place: string }> = {
  standup: { icon: "☕", place: "Kitchen" },
  sync: { icon: "🎨", place: "Room 4" },
  lunch: { icon: "🥗", place: "Downstairs" },
  demo: { icon: "🚀", place: "Online" },
};
const draggable: readonly CalendarEventInput[] = [
  ...events,
  { value: "payday", title: "Payday", start: "2026-12-25", color: "neutral", locked: true },
];

const meta = {
  title: "Components/Event Calendar",
  component: EventCalendar,
  args: { events, now },
  parameters: { layout: "padded" },
} satisfies Meta<typeof EventCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Month: Story = {};
export const Week: Story = { args: { defaultView: "week" } };
export const Day: Story = { args: { defaultView: "day" } };
export const List: Story = { args: { defaultView: "agenda" } };

/** Work days and office hours, with week numbers and a 24-hour clock. */
export const OfficeHours: Story = {
  args: {
    defaultView: "week",
    showWeekends: false,
    showWeekNumbers: true,
    startHour: 8,
    endHour: 18,
    hourCycle: 24,
    firstDayOfWeek: 1,
  },
};

/**
 * Press an empty place, an event or "Add event": a form opens, and what you save is on the calendar.
 * The calendar only tells where somebody pressed. The form and the list of events belong to your app.
 */
export const AddAndEdit: Story = {
  args: { defaultView: "week", height: "32rem" },
  render: function Render(args) {
    const [events, setEvents] = useState(few);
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
      <div style={{ display: "grid", gap: "1rem" }}>
        <EventCalendar
          {...args}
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
  },
};

/** Drag an event to another day. In the week and day views also to another time. Payday is locked. */
export const DragAndDrop: Story = {
  render: function Render(args) {
    const [all, setAll] = useState(draggable);
    const move = ({ event }: EventCalendarMove) =>
      setAll(all.map((old) => (old.value === event.value ? event : old)));
    return <EventCalendar {...args} events={all} onEventMove={move} />;
  },
};

/** You decide what is inside an event. The place, the size and the color stay the same. Compare with the switch. */
export const CustomEventLook: Story = {
  args: { defaultView: "week", startHour: 8, endHour: 17, events: few },
  render: function Render(args) {
    const [custom, setCustom] = useState(true);
    return (
      <div style={{ display: "grid", gap: "1rem" }}>
        <Switch checked={custom} onCheckedChange={setCustom}>
          Custom event look (switch it off to see the default)
        </Switch>
        <EventCalendar
          {...args}
          renderEvent={
            custom
              ? (event, view) => (
                  <>
                    <strong>
                      {extra[event.value]?.icon} {event.title}
                    </strong>
                    {view !== "month" && <span>{extra[event.value]?.place}</span>}
                  </>
                )
              : undefined
          }
        />
      </div>
    );
  },
};

/** Something extra in the header, here a search field. Your app filters the events. */
export const SearchInHeader: Story = {
  args: { defaultView: "agenda" },
  render: function Render(args) {
    const [search, setSearch] = useState("");
    return (
      <EventCalendar
        {...args}
        events={few.filter((event) => event.title.toLowerCase().includes(search.toLowerCase()))}
        actions={
          <Input
            type="search"
            size="sm"
            aria-label="Search events"
            placeholder="Search events"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        }
      />
    );
  },
};

/** Without the day and list views, a day shows all of its events. */
export const OnlyMonth: Story = { args: { views: ["month"] } };

export const RightToLeft: Story = {
  args: {
    locale: "ar-EG",
    labels: {
      today: "اليوم",
      allDay: "طوال اليوم",
      views: { month: "شهر", week: "أسبوع", day: "يوم", agenda: "قائمة" },
    },
  },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
