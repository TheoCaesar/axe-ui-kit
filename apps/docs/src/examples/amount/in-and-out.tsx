import { Amount } from "@nexa-ui/react";

export default function InAndOut() {
  return (
    <div className="demo-stack">
      <Amount value={3150} currency="EUR" locale="en" sign="always" color="income" />
      <Amount value={-42.8} currency="EUR" locale="en" sign="always" color="income" />
      <Amount value={-129} currency="EUR" locale="en" sign="always" crossed />
    </div>
  );
}
