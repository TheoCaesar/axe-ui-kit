import { Component, computed, signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import type {
  CalendarEventInput,
  EventCalendarMove,
  EventCalendarSlot,
  EventCalendarView,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaDatePicker } from "../date-picker/date-picker";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NexaInput } from "../input/input";
import { NexaSwitch } from "../switch/switch";
import { NexaTimePicker } from "../time-picker/time-picker";
import { NEXA_EVENT_CALENDAR } from "./event-calendar";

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

@Component({
  selector: "story-add-and-edit",
  imports: [NEXA_DIALOG, NEXA_EVENT_CALENDAR, NexaButton, NexaDatePicker, NexaInput, NexaTimePicker],
  template: `
    <div style="display: grid; gap: 1rem">
      <nexa-event-calendar
        view="week"
        height="32rem"
        [now]="now"
        [events]="events()"
        addable
        (eventAdd)="addNew($event)"
        pressable
        (eventPress)="draft.set($event)"
      />
      <span role="status">{{ last() }}</span>

      <nexa-dialog size="sm" [open]="!!draft()" (openChange)="$event || draft.set(null)">
        <h2 nexaDialogTitle>{{ draft()?.value ? "Edit event" : "New event" }}</h2>
        <form nexaDialogBody id="event-form" style="display: grid; gap: 1rem" (submit)="save($event)">
          <nexa-input
            label="Title"
            fullWidth
            [value]="draft()?.title ?? ''"
            (valueChange)="change({ title: $event })"
          />
          <nexa-date-picker
            label="Date"
            fullWidth
            [value]="date()"
            (valueChange)="setStart($event, time())"
          />
          <nexa-time-picker
            label="Time"
            helperText="Leave empty for the whole day"
            fullWidth
            clearable
            [step]="15"
            [value]="time()"
            (valueChange)="setStart(date(), $event)"
          />
        </form>
        <div nexaDialogFooter>
          @if (draft()?.value) {
            <button nexaButton variant="ghost" color="danger" (click)="remove()">Delete</button>
          }
          <button nexaButton variant="secondary" nexaDialogClose>Cancel</button>
          <button nexaButton type="submit" form="event-form">Save</button>
        </div>
      </nexa-dialog>
    </div>
  `,
})
class AddAndEditStory {
  readonly now = now;
  readonly events = signal(few);
  /** The event in the form. A new one has no `value` yet. */
  readonly draft = signal<CalendarEventInput | null>(null);
  readonly last = signal("Press an empty place, an event, or “Add event”.");
  readonly date = computed(() => this.draft()?.start.split("T")[0] ?? "");
  readonly time = computed(() => this.draft()?.start.split("T")[1] ?? null);

  addNew({ start }: EventCalendarSlot) {
    this.draft.set({ value: "", title: "", start, color: "success" });
  }

  change(part: Partial<CalendarEventInput>) {
    this.draft.update((draft) => draft && { ...draft, ...part });
  }

  setStart(date: unknown, time: string | null) {
    if (typeof date === "string") this.change({ start: time ? `${date}T${time}` : date });
  }

  save(event: Event) {
    event.preventDefault();
    const draft = this.draft();
    if (!draft) return;
    const saved = { ...draft, title: draft.title || "No title" };
    if (saved.value) this.events.update((all) => all.map((old) => (old.value === saved.value ? saved : old)));
    else this.events.update((all) => [...all, { ...saved, value: crypto.randomUUID() }]);
    this.last.set(`Saved “${saved.title}”.`);
    this.draft.set(null);
  }

  remove() {
    const draft = this.draft();
    this.events.update((all) => all.filter((old) => old.value !== draft?.value));
    this.last.set(`Deleted “${draft?.title}”.`);
    this.draft.set(null);
  }
}

interface Args {
  view: EventCalendarView;
  views: readonly EventCalendarView[];
  pressable: boolean;
  showWeekends: boolean;
  showWeekNumbers: boolean;
  startHour: number;
  endHour: number;
  hourCycle: 12 | 24;
  firstDayOfWeek: number;
}

const meta: Meta<Args> = {
  title: "Components/Event Calendar",
  args: {
    view: "month",
    views: ["month", "week", "day", "agenda"],
    pressable: false,
    showWeekends: true,
    showWeekNumbers: false,
    startHour: 0,
    endHour: 24,
    hourCycle: 12,
    firstDayOfWeek: 0,
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    moduleMetadata: { imports: [NEXA_EVENT_CALENDAR] },
    props: { ...args, events, now },
    template: `
      <nexa-event-calendar
        [events]="events" [now]="now" [view]="view" [views]="views" [pressable]="pressable"
        [showWeekends]="showWeekends" [showWeekNumbers]="showWeekNumbers"
        [startHour]="startHour" [endHour]="endHour" [hourCycle]="hourCycle" [firstDayOfWeek]="firstDayOfWeek"
      />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Month: Story = {};
export const Week: Story = { args: { view: "week" } };
export const Day: Story = { args: { view: "day" } };
export const List: Story = { args: { view: "agenda" } };

/** Work days and office hours, with week numbers and a 24-hour clock. */
export const OfficeHours: Story = {
  args: {
    view: "week",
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
  render: () => ({
    moduleMetadata: { imports: [AddAndEditStory] },
    template: "<story-add-and-edit />",
  }),
};

/** Drag an event to another day. In the week and day views also to another time. Payday is locked. */
export const DragAndDrop: Story = {
  args: { view: "month" },
  render: ({ view }) => {
    const all = signal(draggable);
    const move = ({ event }: EventCalendarMove) =>
      all.update((old) => old.map((one) => (one.value === event.value ? event : one)));
    return {
      moduleMetadata: { imports: [NEXA_EVENT_CALENDAR] },
      props: { all, move, now, view },
      template: `
        <nexa-event-calendar [events]="all()" [now]="now" [view]="view" movable (eventMove)="move($event)" />`,
    };
  },
};

/** You decide what is inside an event. The place, the size and the color stay the same. Compare with the switch. */
export const CustomEventLook: Story = {
  render: () => ({
    moduleMetadata: { imports: [NEXA_EVENT_CALENDAR, NexaSwitch] },
    props: { events: few, extra, now, custom: signal(true) },
    template: `
      <div style="display: grid; gap: 1rem">
        <nexa-switch [checked]="custom()" (checkedChange)="custom.set($event)">
          Custom event look (switch it off to see the default)
        </nexa-switch>
        <nexa-event-calendar [events]="events" [now]="now" view="week" startHour="8" endHour="17">
          @if (custom()) {
            <ng-template nexaCalendarEvent let-event let-view="view">
              <strong>{{ extra[event.value]?.icon }} {{ event.title }}</strong>
              @if (view !== "month") {
                <span>{{ extra[event.value]?.place }}</span>
              }
            </ng-template>
          }
        </nexa-event-calendar>
      </div>`,
  }),
};

/** Something extra in the header, here a search field. Your app filters the events. */
export const SearchInHeader: Story = {
  render: () => {
    const search = signal("");
    const found = computed(() =>
      few.filter((event) => event.title.toLowerCase().includes(search().toLowerCase())),
    );
    return {
      moduleMetadata: { imports: [NEXA_EVENT_CALENDAR, NexaInput] },
      props: { found, search, now },
      template: `
        <nexa-event-calendar [events]="found()" [now]="now" view="agenda">
          <nexa-input type="search" size="sm" ariaLabel="Search events" placeholder="Search events"
            [value]="search()" (valueChange)="search.set($event)" />
        </nexa-event-calendar>`,
    };
  },
};

/** Without the day and list views, a day shows all of its events. */
export const OnlyMonth: Story = { args: { views: ["month"] } };

export const RightToLeft: Story = {
  render: () => ({
    moduleMetadata: { imports: [NEXA_EVENT_CALENDAR] },
    props: {
      events,
      now,
      labels: {
        today: "اليوم",
        allDay: "طوال اليوم",
        views: { month: "شهر", week: "أسبوع", day: "يوم", agenda: "قائمة" },
      },
    },
    template: `
      <div dir="rtl">
        <nexa-event-calendar [events]="events" [now]="now" pressable locale="ar-EG" [labels]="labels" />
      </div>`,
  }),
};
