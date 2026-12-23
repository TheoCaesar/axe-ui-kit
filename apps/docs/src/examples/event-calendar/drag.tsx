import type { CalendarEventInput, EventCalendarMove } from "@nexa-ui/core";
import { EventCalendar } from "@nexa-ui/react";
import { useState } from "react";

const START: readonly CalendarEventInput[] = [
  { value: "sync", title: "Design sync", start: "2026-12-22T10:00", end: "2026-12-22T11:30" },
  { value: "lunch", title: "Lunch with Ada", start: "2026-12-23T12:00", color: "warning" },
  { value: "trip", title: "Work trip", start: "2026-12-16", end: "2026-12-18", color: "success" },
  { value: "payday", title: "Payday", start: "2026-12-24", color: "neutral", locked: true },
];

export default function Drag() {
  const [events, setEvents] = useState(START);
  const [last, setLast] = useState("Drag an event to another day. Payday is locked.");

  const move = ({ event }: EventCalendarMove) => {
    setEvents(events.map((old) => (old.value === event.value ? event : old)));
    setLast(`Moved “${event.title}” to ${event.start}.`);
  };
  return (
    <div className="demo-stack">
      <EventCalendar now="2026-12-23T09:30" height="26rem" events={events} onEventMove={move} />
      <span role="status">{last}</span>
    </div>
  );
}
