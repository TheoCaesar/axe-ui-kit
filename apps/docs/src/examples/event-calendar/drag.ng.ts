import { Component, signal } from "@angular/core";
import type { CalendarEventInput, EventCalendarMove } from "@nexa-ui/core";
import { NexaEventCalendar } from "@nexa-ui/angular";

@Component({
  selector: "demo-event-calendar-drag",
  imports: [NexaEventCalendar],
  template: `
    <div class="demo-stack">
      <nexa-event-calendar
        now="2026-12-23T09:30"
        height="26rem"
        [events]="events()"
        movable
        (eventMove)="move($event)"
      />
      <span role="status">{{ last() }}</span>
    </div>
  `,
})
export default class EventCalendarDragDemo {
  readonly events = signal<readonly CalendarEventInput[]>([
    { value: "sync", title: "Design sync", start: "2026-12-22T10:00", end: "2026-12-22T11:30" },
    { value: "lunch", title: "Lunch with Ada", start: "2026-12-23T12:00", color: "warning" },
    { value: "trip", title: "Work trip", start: "2026-12-16", end: "2026-12-18", color: "success" },
    { value: "payday", title: "Payday", start: "2026-12-24", color: "neutral", locked: true },
  ]);
  readonly last = signal("Drag an event to another day. Payday is locked.");

  move({ event }: EventCalendarMove) {
    this.events.update((all) => all.map((old) => (old.value === event.value ? event : old)));
    this.last.set(`Moved “${event.title}” to ${event.start}.`);
  }
}
