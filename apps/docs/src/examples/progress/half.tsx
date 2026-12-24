import { CircularProgress } from "@nexa-ui/react";

export default function Half() {
  return (
    <div className="demo-row">
      <CircularProgress shape="half" value={40} showValue aria-label="Storage used" />
      <CircularProgress
        shape="half"
        size="lg"
        value={72}
        showValue
        color="success"
        aria-label="Goal of this month"
      />
    </div>
  );
}
