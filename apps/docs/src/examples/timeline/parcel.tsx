import { Timeline, TimelineItem } from "@nexa-ui/react";

const check = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export default function Parcel() {
  return (
    <Timeline variant="subtle">
      <TimelineItem
        time="Monday, 09:12"
        dateTime="2027-01-04T09:12"
        title="Ordered"
        color="success"
        icon={check}
      >
        Paid by card.
      </TimelineItem>
      <TimelineItem
        time="Tuesday, 11:40"
        dateTime="2027-01-05T11:40"
        title="Packed"
        color="success"
        icon={check}
      />
      <TimelineItem time="Now" title="On its way" loading line="dashed">
        With the courier.
      </TimelineItem>
      <TimelineItem time="Tomorrow" title="Delivery" color="neutral" />
    </Timeline>
  );
}
