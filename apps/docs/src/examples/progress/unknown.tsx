import { CircularProgress, Progress } from "@nexa-ui/react";

export default function Unknown() {
  return (
    <div className="demo-field">
      <Progress label="Looking for updates" />
      <CircularProgress aria-label="Looking for updates" />
    </div>
  );
}
