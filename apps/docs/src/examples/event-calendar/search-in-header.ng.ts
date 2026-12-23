import { Component, computed, signal } from "@angular/core";
import type { CalendarEventInput } from "@nexa-ui/core";
import { NexaEventCalendar, NexaInput } from "@nexa-ui/angular";

const events: readonly CalendarEventInput[] = [
  { value: "standup", title: "Standup", start: "2026-12-21T09:00", color: "neutral" },
  { value: "sync", title: "Design sync", start: "2026-12-22T10:00" },
  { value: "lunch", title: "Lunch with Ada", start: "2026-12-23T12:00", color: "warning" },
  { value: "demo", title: "Product demo", start: "2026-12-24T14:00", color: "success" },
];

@Component({
  selector: "demo-event-calendar-search-in-header",
  imports: [NexaEventCalendar, NexaInput],
  template: `
    <nexa-event-calendar now="2026-12-23T09:30" view="agenda" [events]="found()">
      <nexa-input
        type="search"
        size="sm"
        ariaLabel="Search events"
        placeholder="Search events"
        [(value)]="search"
      />
    </nexa-event-calendar>
  `,
})
export default class EventCalendarSearchInHeaderDemo {
  readonly search = signal("");
  readonly found = computed(() =>
    events.filter((event) => event.title.toLowerCase().includes(this.search().toLowerCase())),
  );
}
