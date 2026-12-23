import { getToday } from "@nexa-ui/core";
import { DateRangePicker } from "@nexa-ui/react";

export default function Stay() {
  return (
    <DateRangePicker
      label="Your stay"
      helperText="At least two nights, at most two weeks."
      presets={[]}
      min={getToday()}
      minDays={3}
      maxDays={15}
    />
  );
}
