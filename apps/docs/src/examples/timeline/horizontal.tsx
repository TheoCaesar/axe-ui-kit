import { Timeline, TimelineItem } from "@nexa-ui/react";

export default function Horizontal() {
  return (
    <Timeline orientation="horizontal" variant="outline">
      <TimelineItem time="January" title="Design" color="success" />
      <TimelineItem time="March" title="Build" />
      <TimelineItem time="May" title="Test" line="dashed" color="neutral" />
      <TimelineItem time="June" title="Release" color="neutral" />
    </Timeline>
  );
}
