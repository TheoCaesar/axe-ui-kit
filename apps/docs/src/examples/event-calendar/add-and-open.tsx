import { getToday, type CalendarEventInput } from "@nexa-ui/core";
import { EventCalendar } from "@nexa-ui/react";
import { useState } from "react";

const today = getToday();

export default function AddAndOpen() {
  const [events, setEvents] = useState<readonly CalendarEventInput[]>([
    { value: "sync", title: "Design sync", start: `${today}T10:00`, end: `${today}T11:30` },
    { value: "lunch", title: "Lunch", start: `${today}T12:30`, color: "warning" },
  ]);
  const [last, setLast] = useState("Press an event, or an empty place");

  // Your app would open a dialog with a form here.
  const add = (start: string) => {
    setEvents([...events, { value: crypto.randomUUID(), title: "New event", start, color: "success" }]);
    setLast(`Added on ${start}`);
  };

  return (
    <div className="demo-stack">
      <EventCalendar
        defaultView="week"
        height="24rem"
        events={events}
        onEventPress={(event) => setLast(`Opened ${event.title}`)}
        onSlotPress={({ date, time }) => add(time ? `${date}T${time}` : date)}
        onAddEvent={add}
      />
      <span>{last}</span>
    </div>
  );
}
