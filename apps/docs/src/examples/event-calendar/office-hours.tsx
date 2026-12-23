import type { CalendarEventInput } from "@nexa-ui/core";
import { EventCalendar } from "@nexa-ui/react";

const events: readonly CalendarEventInput[] = [
  {
    value: "standup",
    title: "Standup",
    start: "2026-12-21T09:00",
    end: "2026-12-21T09:30",
    color: "neutral",
  },
  { value: "deep", title: "Deep work", start: "2026-12-23T09:00", end: "2026-12-23T11:00", color: "info" },
  { value: "sync", title: "Design sync", start: "2026-12-23T10:00", end: "2026-12-23T11:30" },
  { value: "lunch", title: "Lunch", start: "2026-12-23T12:30", end: "2026-12-23T13:15", color: "warning" },
  {
    value: "demo",
    title: "Product demo",
    start: "2026-12-23T15:00",
    end: "2026-12-23T16:30",
    color: "success",
  },
  { value: "holiday", title: "Winter holiday", start: "2026-12-24", end: "2026-12-28", color: "danger" },
];

export default function OfficeHours() {
  return (
    <EventCalendar
      events={events}
      now="2026-12-23T14:20"
      defaultView="week"
      views={["week", "day"]}
      showWeekends={false}
      startHour={8}
      endHour={18}
      hourCycle={24}
      firstDayOfWeek={1}
    />
  );
}
