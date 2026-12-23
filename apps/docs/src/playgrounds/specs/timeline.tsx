import {
  TIMELINE_ALIGNS,
  TIMELINE_ORIENTATIONS,
  TIMELINE_SIZES,
  TIMELINE_TIME_POSITIONS,
  TIMELINE_VARIANTS,
} from "@nexa-ui/core";
import { Timeline, TimelineItem } from "@nexa-ui/react";
import { oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    orientation: oneOf(TIMELINE_ORIENTATIONS, "vertical"),
    align: oneOf(TIMELINE_ALIGNS, "start"),
    variant: oneOf(TIMELINE_VARIANTS, "solid"),
    size: oneOf(TIMELINE_SIZES, "md"),
    timePosition: oneOf(TIMELINE_TIME_POSITIONS, "inline"),
  },
  render: (props) => (
    <Timeline {...props}>
      <TimelineItem time="09:12" title="Ordered">
        Paid by card.
      </TimelineItem>
      <TimelineItem time="14:30" title="On its way" loading line="dashed" />
      <TimelineItem time="Tomorrow" title="Delivery" color="neutral" />
    </Timeline>
  ),
  react: (a) => `<Timeline${a}>
  <TimelineItem time="09:12" title="Ordered">Paid by card.</TimelineItem>
  <TimelineItem time="14:30" title="On its way" loading line="dashed" />
  <TimelineItem time="Tomorrow" title="Delivery" color="neutral" />
</Timeline>`,
  angular: (a) => `<ol nexaTimeline${a}>
  <li nexaTimelineItem time="09:12" itemTitle="Ordered">Paid by card.</li>
  <li nexaTimelineItem time="14:30" itemTitle="On its way" loading line="dashed"></li>
  <li nexaTimelineItem time="Tomorrow" itemTitle="Delivery" color="neutral"></li>
</ol>`,
} satisfies PlaygroundSpec;
