import { TimePicker } from "@nexa-ui/react";

export default function Clocks() {
  return (
    <div className="demo-field">
      <TimePicker label="Your own language" defaultValue="21:05" />
      <TimePicker label="Always 24 hours" hourCycle={24} defaultValue="21:05" />
      <TimePicker label="With seconds" showSeconds showNow clearable defaultValue="21:05:30" />
    </div>
  );
}
