import { Button, RelativeTime } from "@nexa-ui/react";
import { useState } from "react";

export default function Saved() {
  const [savedAt, setSavedAt] = useState("2026-05-03T09:30:00Z");
  return (
    <div className="demo-row">
      <Button onClick={() => setSavedAt(new Date().toISOString())}>Save</Button>
      <span>
        Saved: <RelativeTime value={savedAt} absoluteAfter={30} locale="en" />
      </span>
    </div>
  );
}
