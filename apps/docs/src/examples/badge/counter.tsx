import { BadgeAnchor, Button } from "@nexa-ui/react";
import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(8);
  return (
    <div className="demo-row">
      <BadgeAnchor content={count} max={9} label={`${count} notifications`}>
        <Button iconOnly variant="ghost" aria-label="Notifications">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
        </Button>
      </BadgeAnchor>
      <Button size="sm" variant="secondary" onClick={() => setCount(count + 1)}>
        Add one
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setCount(0)}>
        Clear
      </Button>
    </div>
  );
}
