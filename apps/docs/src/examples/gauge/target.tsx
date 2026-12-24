import { Gauge } from "@nexa-ui/react";

const euros = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

export default function Target() {
  return (
    <Gauge
      label="Sales this month"
      value={6400}
      max={10000}
      target={8000}
      format={euros}
      caption="Sales"
      shape="half"
      height={200}
    />
  );
}
