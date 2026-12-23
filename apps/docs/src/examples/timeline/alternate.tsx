import { Timeline, TimelineItem } from "@nexa-ui/react";

export default function Alternate() {
  return (
    <Timeline align="alternate" timePosition="opposite">
      <TimelineItem time="1843" title="First program">
        Ada Lovelace writes it for a machine that is never finished.
      </TimelineItem>
      <TimelineItem time="1952" title="First compiler">
        Grace Hopper lets a computer translate the code.
      </TimelineItem>
      <TimelineItem time="1991" title="First website">
        Tim Berners-Lee puts it online.
      </TimelineItem>
    </Timeline>
  );
}
