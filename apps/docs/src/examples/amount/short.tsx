import { Amount } from "@nexa-ui/react";

export default function Short() {
  return (
    <div className="demo-stack">
      <Amount value={1_250_000} currency="EUR" locale="en" size="lg" compact uppercase />
      <Amount value={3400} currency="EUR" locale="en" size="lg" compact uppercase={false} />
    </div>
  );
}
