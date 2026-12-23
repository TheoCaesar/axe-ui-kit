import { Button, Checkbox } from "@nexa-ui/react";
import { useState } from "react";

export default function Terms() {
  const [accepted, setAccepted] = useState(false);
  const [sent, setSent] = useState(false);
  return (
    <div className="demo-stack">
      <Checkbox
        checked={accepted}
        onCheckedChange={setAccepted}
        invalid={sent && !accepted}
        errorText="You must accept the terms."
      >
        I accept the terms
      </Checkbox>
      <Button onClick={() => setSent(true)}>Sign up</Button>
    </div>
  );
}
