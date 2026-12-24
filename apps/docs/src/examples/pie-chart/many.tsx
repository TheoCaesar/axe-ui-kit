import { PieChart } from "@nexa-ui/react";

const countries = [
  { label: "Netherlands", value: 410 },
  { label: "Germany", value: 320 },
  { label: "Belgium", value: 210 },
  { label: "Spain", value: 60 },
  { label: "Italy", value: 40 },
  { label: "Poland", value: 32 },
  { label: "Austria", value: 18 },
];

export default function Many() {
  return <PieChart label="Orders per country" data={countries} maxSlices={4} legend="right" />;
}
