import { TimePicker } from "@nexa-ui/react";

export default function Appointment() {
  return (
    <TimePicker
      label="Appointment"
      helperText="We have lunch from 12 to 1."
      view="list"
      step={30}
      min="09:00"
      max="17:00"
      isTimeDisabled={(time) => time >= "12:00" && time < "13:00"}
    />
  );
}
