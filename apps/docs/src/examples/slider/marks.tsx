import { Slider } from "@nexa-ui/react";

const sizes = [
  { value: 0, label: "S" },
  { value: 1, label: "M" },
  { value: 2, label: "L" },
  { value: 3, label: "XL" },
];

export default function Marks() {
  return (
    <div className="demo-field">
      <Slider
        label="Size"
        max={3}
        marks={sizes}
        defaultValue={1}
        formatValue={(value) => sizes[value]!.label}
      />
    </div>
  );
}
