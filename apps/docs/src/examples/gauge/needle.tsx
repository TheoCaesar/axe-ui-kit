import { Gauge } from "@nexa-ui/react";

const ranges = [
  { to: 50, label: "Low", color: "success" },
  { to: 80, label: "Busy", color: "warning" },
  { to: 100, label: "Full", color: "danger" },
];

export default function Needle() {
  return <Gauge label="Server load" value={64} ranges={ranges} variant="needle" shape="half" height={220} />;
}
