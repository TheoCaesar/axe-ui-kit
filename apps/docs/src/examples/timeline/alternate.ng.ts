import { Component } from "@angular/core";
import { NEXA_TIMELINE } from "@nexa-ui/angular";

@Component({
  selector: "demo-timeline-alternate",
  imports: [NEXA_TIMELINE],
  template: `
    <ol nexaTimeline align="alternate" timePosition="opposite">
      <li nexaTimelineItem time="1843" itemTitle="First program">
        Ada Lovelace writes it for a machine that is never finished.
      </li>
      <li nexaTimelineItem time="1952" itemTitle="First compiler">
        Grace Hopper lets a computer translate the code.
      </li>
      <li nexaTimelineItem time="1991" itemTitle="First website">Tim Berners-Lee puts it online.</li>
    </ol>
  `,
})
export default class Alternate {}
