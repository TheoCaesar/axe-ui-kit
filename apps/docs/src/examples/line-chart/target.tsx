import { LineChart } from "@nexa-ui/react";

const rows = [
  { month: "Jan", revenue: 42000, costs: 29000 },
  { month: "Feb", revenue: 38500, costs: 31000 },
  { month: "Mar", revenue: 51200, costs: 30400 },
  { month: "Apr", revenue: 47800, costs: 33900 },
  { month: "May", revenue: 58300, costs: 35100 },
];
const series = [
  { key: "revenue", label: "Revenue" },
  { key: "costs", label: "Costs" },
];
const target = [{ value: 55000, label: "Target" }];
const euros = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

export default function Target() {
  return (
    <LineChart
      label="Money per month"
      data={rows}
      x="month"
      series={series}
      format={euros}
      references={target}
      endLabels
    />
  );
}
