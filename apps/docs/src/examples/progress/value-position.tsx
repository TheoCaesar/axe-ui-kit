import { Progress } from "@nexa-ui/react";

export default function ValuePosition() {
  return (
    <div style={{ display: "grid", gap: "1.5rem", width: "min(20rem, 100%)" }}>
      <Progress label="Photos" value={64} showValue valuePosition="floating-top" />
      <Progress label="Videos" value={35} showValue valuePosition="end" />
    </div>
  );
}
