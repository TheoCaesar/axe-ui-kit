import { StatusIndicator } from "@nexa-ui/react";

export default function Services() {
  return (
    <div className="demo-row">
      <StatusIndicator color="success" icon variant="subtle">
        Website
      </StatusIndicator>
      <StatusIndicator color="warning" icon variant="subtle">
        Search is slow
      </StatusIndicator>
      <StatusIndicator color="danger" pulse variant="subtle">
        Payments are down
      </StatusIndicator>
    </div>
  );
}
