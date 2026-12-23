import { Component, signal } from "@angular/core";
import { getToday, type CalendarEventInput } from "@nexa-ui/core";
import { NexaEventCalendar } from "@nexa-ui/angular";

const today = getToday();

@Component({
  selector: "demo-event-calendar-add-and-open",
  imports: [NexaEventCalendar],
  template: `
    <div class="demo-stack">
      <nexa-event-calendar
        view="week"
        height="24rem"
        [events]="events()"
        pressable
        selectable
        addable
        (eventPress)="last.set('Opened ' + $event.title)"
        (slotPress)="add($event.time ? $event.date + 'T' + $event.time : $event.date)"
        (eventAdd)="add($event)"
      />
      <span>{{ last() }}</span>
    </div>
  `,
})
export default class EventCalendarAddAndOpenDemo {
  readonly last = signal("Press an event, or an empty place");
  readonly events = signal<readonly CalendarEventInput[]>([
    { value: "sync", title: "Design sync", start: `${today}T10:00`, end: `${today}T11:30` },
    { value: "lunch", title: "Lunch", start: `${today}T12:30`, color: "warning" },
  ]);

  // Your app would open a dialog with a form here.
  add(start: string) {
    this.events.update((events) => [
      ...events,
      { value: crypto.randomUUID(), title: "New event", start, color: "success" },
    ]);
    this.last.set(`Added on ${start}`);
  }
}
