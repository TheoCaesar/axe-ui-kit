import { Stat, StatGroup } from "@nexa-ui/react";

const euro = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

export default function Group() {
  return (
    <StatGroup variant="cards">
      <Stat label="Visitors" value={48210} change={3.1} helpText="this week" />
      <Stat label="Orders" value={1204} change={-1.4} helpText="this week" />
      <Stat label="Revenue" value={12480} format={euro} change={12.5} helpText="this week" />
    </StatGroup>
  );
}
