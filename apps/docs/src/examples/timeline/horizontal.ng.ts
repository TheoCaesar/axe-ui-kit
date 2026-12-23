import { Component } from "@angular/core";
import { NEXA_TIMELINE } from "@nexa-ui/angular";

@Component({
  selector: "demo-timeline-horizontal",
  imports: [NEXA_TIMELINE],
  template: `
    <ol nexaTimeline orientation="horizontal" variant="outline">
      <li nexaTimelineItem time="January" itemTitle="Design" color="success"></li>
      <li nexaTimelineItem time="March" itemTitle="Build"></li>
      <li nexaTimelineItem time="May" itemTitle="Test" line="dashed" color="neutral"></li>
      <li nexaTimelineItem time="June" itemTitle="Release" color="neutral"></li>
    </ol>
  `,
})
export default class Horizontal {}
