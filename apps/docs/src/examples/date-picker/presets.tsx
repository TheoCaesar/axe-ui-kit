import { addDays, getToday, startOfMonth, type DatePreset } from "@nexa-ui/core";
import { DatePicker } from "@nexa-ui/react";

const today = getToday();
const presets: DatePreset[] = [
  { label: "Last 7 days", value: { start: addDays(today, -6), end: today } },
  { label: "Last 30 days", value: { start: addDays(today, -29), end: today } },
  { label: "This month", value: { start: startOfMonth(today), end: today } },
];

export default function Presets() {
  return (
    <DatePicker
      label="Report"
      mode="range"
      max={today}
      presets={presets}
      defaultValue={{ start: addDays(today, -6), end: today }}
    />
  );
}
