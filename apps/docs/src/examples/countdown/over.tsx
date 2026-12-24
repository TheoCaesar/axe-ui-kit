import { Button, Countdown } from "@nexa-ui/react";
import { useState } from "react";

export default function Over() {
  const [end, setEnd] = useState(0);
  return (
    <div className="demo-row">
      <Countdown
        to={end}
        units={["minute", "second"]}
        locale="en"
        completed={<strong>We are live!</strong>}
      />
      <Button variant="secondary" onClick={() => setEnd(Date.now() + 10_000)}>
        Ten seconds
      </Button>
    </div>
  );
}
