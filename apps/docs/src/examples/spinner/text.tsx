import { Spinner } from "@nexa-ui/react";

export default function Text() {
  return (
    <div className="demo-row" role="status">
      <Spinner size="sm" color="current" label={null} />
      Looking for flights…
    </div>
  );
}
