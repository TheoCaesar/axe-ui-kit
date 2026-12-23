import { Component } from "@angular/core";
import { NEXA_TIMELINE } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-timeline",
  imports: [NEXA_TIMELINE],
  template: `
    <ol
      nexaTimeline
      [orientation]="args().orientation"
      [align]="args().align"
      [variant]="args().variant"
      [size]="args().size"
      [timePosition]="args().timePosition"
    >
      <li nexaTimelineItem time="09:12" itemTitle="Ordered">Paid by card.</li>
      <li nexaTimelineItem time="14:30" itemTitle="On its way" loading line="dashed"></li>
      <li nexaTimelineItem time="Tomorrow" itemTitle="Delivery" color="neutral"></li>
    </ol>
  `,
})
export default class PlayTimeline extends Play {}
