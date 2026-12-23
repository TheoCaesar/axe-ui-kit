import { Component } from "@angular/core";
import { NEXA_TIMELINE } from "@nexa-ui/angular";

@Component({
  selector: "demo-timeline-parcel",
  imports: [NEXA_TIMELINE],
  template: `
    <ol nexaTimeline variant="subtle">
      @for (event of done; track event.title) {
        <li
          nexaTimelineItem
          color="success"
          [time]="event.time"
          [dateTime]="event.dateTime"
          [itemTitle]="event.title"
        >
          <svg
            nexaTimelineIcon
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {{ event.text }}
        </li>
      }
      <li nexaTimelineItem time="Now" itemTitle="On its way" loading line="dashed">With the courier.</li>
      <li nexaTimelineItem time="Tomorrow" itemTitle="Delivery" color="neutral"></li>
    </ol>
  `,
})
export default class Parcel {
  readonly done = [
    { time: "Monday, 09:12", dateTime: "2027-01-04T09:12", title: "Ordered", text: "Paid by card." },
    { time: "Tuesday, 11:40", dateTime: "2027-01-05T11:40", title: "Packed", text: "" },
  ];
}
