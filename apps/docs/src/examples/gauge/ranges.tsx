import { Gauge } from "@nexa-ui/react";

const ranges = [
  { to: 50, label: "Poor" },
  { to: 80, label: "Fair" },
  { to: 100, label: "Good" },
];

export default function Ranges() {
  return <Gauge label="Page speed" value={72} ranges={ranges} height={240} />;
}
