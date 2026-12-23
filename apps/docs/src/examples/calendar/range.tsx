import type { DateRange } from "@nexa-ui/core";
import { Calendar } from "@nexa-ui/react";
import { useState } from "react";

export default function Range() {
  const [stay, setStay] = useState<DateRange | null>(null);
  return (
    <div className="demo-stack">
      <Calendar mode="range" value={stay} onValueChange={setStay} minDays={3} maxDays={7} />
      <span>{stay ? `From ${stay.start} to ${stay.end}` : "Choose three to seven days."}</span>
    </div>
  );
}
