import { ActivityGauge } from "@nexa-ui/react";

const rings = [{ label: "Storage", value: 38, max: 50, color: "primary" }];

export default function One() {
  return (
    <ActivityGauge label="Storage" data={rings} centerValue="38 GB" centerLabel="of 50 GB" height={200} />
  );
}
