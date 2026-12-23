import { DatePicker } from "@nexa-ui/react";

export default function Formats() {
  return (
    <div className="demo-field">
      <DatePicker label="British" locale="en-GB" defaultValue="2027-01-31" fullWidth />
      <DatePicker label="In words" format={{ dateStyle: "full" }} defaultValue="2027-01-31" fullWidth />
    </div>
  );
}
