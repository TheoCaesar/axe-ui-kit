import { NumberInput } from "@nexa-ui/react";

export default function Formats() {
  return (
    <div className="demo-field">
      <NumberInput
        label="Price"
        locale="nl-NL"
        format={{ style: "currency", currency: "EUR" }}
        defaultValue={1250.5}
        step={0.5}
      />
      <NumberInput
        label="Discount"
        format={{ style: "percent" }}
        defaultValue={0.15}
        step={0.05}
        min={0}
        max={1}
      />
      <NumberInput label="Weight" suffix="kg" precision={1} step={0.1} defaultValue={72.5} />
    </div>
  );
}
