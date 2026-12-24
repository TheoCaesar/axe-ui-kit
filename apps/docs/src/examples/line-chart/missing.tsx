import { LineChart } from "@nexa-ui/react";

const rows = [
  { time: "8:00", temperature: 21.4 },
  { time: "9:00", temperature: 21.9 },
  { time: "10:00", temperature: 22.6 },
  { time: "11:00", temperature: null },
  { time: "12:00", temperature: 23.8 },
  { time: "13:00", temperature: 23.1 },
];
const series = [{ key: "temperature", label: "Temperature" }];
const celsius = { style: "unit", unit: "celsius" } as const;

export default function Missing() {
  return <LineChart label="Temperature" data={rows} x="time" series={series} format={celsius} dots />;
}
