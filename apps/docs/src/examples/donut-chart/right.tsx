import { DonutChart } from "@nexa-ui/react";

const traffic = [
  { label: "Search", value: 5120 },
  { label: "Social media", value: 2840 },
  { label: "Direct", value: 1960 },
  { label: "Email", value: 1130 },
];

export default function Right() {
  return <DonutChart label="Where visitors come from" data={traffic} legend="right" />;
}
