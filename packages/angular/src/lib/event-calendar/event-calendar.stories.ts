import { signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import type { CalendarEventInput, EventCalendarView } from "@nexa-ui/core";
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
    pressable: true,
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

/** Press an empty place, or the button. */
export const Adding: Story = {
  render: () => {
    const all = signal(events);
    const add = (start: string) =>
      all.update((old) => [
        ...old,
        { value: `new-${old.length}`, title: "New event", start, color: "warning" as const },
      ]);
    return {
      moduleMetadata: { imports: [NEXA_EVENT_CALENDAR] },
      props: { all, add, now },
      template: `
        <nexa-event-calendar
          [events]="all()" [now]="now" view="week" pressable selectable addable
          (eventAdd)="add($event)"
          (slotPress)="add($event.time ? $event.date + 'T' + $event.time : $event.date)"
        />`,
    };
  },
};

export const OwnEvents: Story = {
  render: () => ({
    moduleMetadata: { imports: [NEXA_EVENT_CALENDAR] },
    props: { events, now },
    template: `
      <nexa-event-calendar [events]="events" [now]="now" pressable>
        <span>13 events</span>
        <ng-template nexaCalendarEvent let-event><em>{{ event.title }}</em></ng-template>
      </nexa-event-calendar>`,
  }),
};

/** Without the day and list views, a day shows all of its events. */
export const OnlyMonth: Story = { args: { views: ["month"], pressable: false } };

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
