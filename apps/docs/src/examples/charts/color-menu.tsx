import { LineChart } from "@nexa-ui/react";
import { useState } from "react";

const rows = [
  { month: "Jan", revenue: 42, costs: 29 },
  { month: "Feb", revenue: 38, costs: 31 },
  { month: "Mar", revenue: 51, costs: 27 },
  { month: "Apr", revenue: 57, costs: 33 },
];
const series = [
  { key: "revenue", label: "Revenue" },
  { key: "costs", label: "Costs" },
];

export default function ColorMenu() {
  const [colors, setColors] = useState({});
  return (
    <div>
      <LineChart
        label="Money per month"
        data={rows}
        x="month"
        series={series}
        colorMenu
        pickedColors={colors}
        onPickedColorsChange={setColors}
      />
      <p>To save: {JSON.stringify(colors)}</p>
    </div>
  );
}
