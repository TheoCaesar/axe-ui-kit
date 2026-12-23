import { CircularProgress } from "@nexa-ui/react";

export default function Circular() {
  return (
    <div className="demo-row">
      <CircularProgress size="sm" value={25} aria-label="Storage used" />
      <CircularProgress size="md" value={50} aria-label="Storage used" />
      <CircularProgress size="lg" value={72} showValue color="success" aria-label="Storage used" />
    </div>
  );
}
