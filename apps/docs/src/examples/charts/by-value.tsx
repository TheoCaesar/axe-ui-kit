import { ColumnChart } from "@nexa-ui/react";
import type { ChartSeriesInput } from "@nexa-ui/core";

const rows = [
  { quarter: "Q1", change: 4.2 },
  { quarter: "Q2", change: -1.8 },
  { quarter: "Q3", change: 2.6 },
  { quarter: "Q4", change: -3.1 },
];
const series: ChartSeriesInput[] = [
  { key: "change", label: "Growth in %", colorBy: (value) => (value < 0 ? "danger" : "success") },
];

export default function ByValue() {
  return <ColumnChart label="Growth per quarter" data={rows} x="quarter" series={series} showValues />;
}
