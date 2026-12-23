import type { CalendarEventInput } from "@nexa-ui/core";
import { EventCalendar, Switch } from "@nexa-ui/react";
import { useState } from "react";

const events: readonly CalendarEventInput[] = [
  { value: "standup", title: "Standup", start: "2026-12-21T09:00", color: "neutral" },
  { value: "sync", title: "Design sync", start: "2026-12-22T10:00" },
  { value: "lunch", title: "Lunch with Ada", start: "2026-12-23T12:00", color: "warning" },
  { value: "demo", title: "Product demo", start: "2026-12-24T14:00", color: "success" },
];
/** Your own data, found by the `value` of the event. */
const extra: Record<string, { icon: string; place: string }> = {
  standup: { icon: "☕", place: "Kitchen" },
  sync: { icon: "🎨", place: "Room 4" },
  lunch: { icon: "🥗", place: "Downstairs" },
  demo: { icon: "🚀", place: "Online" },
};

export default function CustomEventLook() {
  const [custom, setCustom] = useState(true);
  return (
    <div className="demo-stack">
      <Switch checked={custom} onCheckedChange={setCustom}>
        Custom event look (switch it off to see the default)
      </Switch>
      <EventCalendar
        now="2026-12-23T09:30"
        defaultView="week"
        startHour={8}
        endHour={17}
        height="26rem"
        events={events}
        renderEvent={
          custom
            ? (event, view) => (
                <>
                  <strong>
                    {extra[event.value]?.icon} {event.title}
                  </strong>
                  {view !== "month" && <span>{extra[event.value]?.place}</span>}
                </>
              )
            : undefined
        }
      />
    </div>
  );
}
