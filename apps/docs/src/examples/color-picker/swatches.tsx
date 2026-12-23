import { ColorPicker } from "@nexa-ui/react";

const swatches = [
  { color: "#4f46e5", label: "Indigo" },
  { color: "#0284c7", label: "Blue" },
  { color: "#16a34a", label: "Green" },
  { color: "#f59e0b", label: "Amber" },
  { color: "#dc2626", label: "Red" },
];

export default function Swatches() {
  return (
    <div className="demo-field">
      <ColorPicker label="With suggestions" swatches={swatches} defaultValue="#16a34a" />
      <ColorPicker label="Only these" swatches={swatches} swatchesOnly defaultValue="#4f46e5" />
    </div>
  );
}
