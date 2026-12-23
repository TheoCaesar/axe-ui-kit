import { type CalendarEventInput, type EventCalendarView } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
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

const meta = {
  title: "Components/Event Calendar",
  component: EventCalendar,
  args: { events, now, onEventPress: () => {} },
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

/** Press an empty place, or the button. */
export const Adding: Story = {
  render: function Render(args) {
    const [all, setAll] = useState(events);
    const [view, setView] = useState<EventCalendarView>("week");
    const add = (start: string) =>
      setAll([...all, { value: `new-${all.length}`, title: "New event", start, color: "warning" }]);
    return (
      <EventCalendar
        {...args}
        events={all}
        view={view}
        onViewChange={setView}
        onAddEvent={add}
        onSlotPress={({ date, time }) => add(time ? `${date}T${time}` : date)}
      />
    );
  },
};

export const OwnEvents: Story = {
  args: { renderEvent: (event) => <em>{event.title}</em>, actions: <span>13 events</span> },
};

/** Without the day and list views, a day shows all of its events. */
export const OnlyMonth: Story = { args: { views: ["month"], onEventPress: undefined } };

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
