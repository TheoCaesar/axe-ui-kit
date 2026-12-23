import { Component, signal } from "@angular/core";
import type { CalendarEventInput } from "@nexa-ui/core";
import { NEXA_EVENT_CALENDAR, NexaSwitch } from "@nexa-ui/angular";

@Component({
  selector: "demo-event-calendar-custom-event-look",
  imports: [NEXA_EVENT_CALENDAR, NexaSwitch],
  template: `
    <div class="demo-stack">
      <nexa-switch [(checked)]="custom">Custom event look (switch it off to see the default)</nexa-switch>
      <nexa-event-calendar
        now="2026-12-23T09:30"
        view="week"
        startHour="8"
        endHour="17"
        height="26rem"
        [events]="events"
      >
        @if (custom()) {
          <ng-template nexaCalendarEvent let-event let-view="view">
            <strong>{{ extra[event.value]?.icon }} {{ event.title }}</strong>
            @if (view !== "month") {
              <span>{{ extra[event.value]?.place }}</span>
            }
          </ng-template>
        }
      </nexa-event-calendar>
    </div>
  `,
})
export default class EventCalendarCustomEventLookDemo {
  readonly custom = signal(true);
  readonly events: readonly CalendarEventInput[] = [
    { value: "standup", title: "Standup", start: "2026-12-21T09:00", color: "neutral" },
    { value: "sync", title: "Design sync", start: "2026-12-22T10:00" },
    { value: "lunch", title: "Lunch with Ada", start: "2026-12-23T12:00", color: "warning" },
    { value: "demo", title: "Product demo", start: "2026-12-24T14:00", color: "success" },
  ];
  /** Your own data, found by the `value` of the event. */
  readonly extra: Record<string, { icon: string; place: string }> = {
    standup: { icon: "☕", place: "Kitchen" },
    sync: { icon: "🎨", place: "Room 4" },
    lunch: { icon: "🥗", place: "Downstairs" },
    demo: { icon: "🚀", place: "Online" },
  };
}
