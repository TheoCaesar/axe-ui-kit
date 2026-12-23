import { DateRangePicker } from "@nexa-ui/react";

export default function Presets() {
  return (
    <DateRangePicker
      label="Report"
      presets={[
        "thisMonth",
        "lastMonth",
        { label: "Summer 2026", value: { start: "2026-06-01", end: "2026-08-31" } },
      ]}
      presetLabels={{ thisMonth: "Month so far" }}
      clearable
    />
  );
}
