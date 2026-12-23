import type { CalendarEventInput } from "@nexa-ui/core";
import { EventCalendar, Input } from "@nexa-ui/react";
import { useState } from "react";

const events: readonly CalendarEventInput[] = [
  { value: "standup", title: "Standup", start: "2026-12-21T09:00", color: "neutral" },
  { value: "sync", title: "Design sync", start: "2026-12-22T10:00" },
  { value: "lunch", title: "Lunch with Ada", start: "2026-12-23T12:00", color: "warning" },
  { value: "demo", title: "Product demo", start: "2026-12-24T14:00", color: "success" },
];

export default function SearchInHeader() {
  const [search, setSearch] = useState("");
  const found = events.filter((event) => event.title.toLowerCase().includes(search.toLowerCase()));
  return (
    <EventCalendar
      now="2026-12-23T09:30"
      defaultView="agenda"
      events={found}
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
}
