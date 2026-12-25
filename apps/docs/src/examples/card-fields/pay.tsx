import { Button, CardFields } from "@nexa-ui/react";
import { useState } from "react";

export default function Pay() {
  const [pressed, setPressed] = useState(false);
  const [valid, setValid] = useState(false);
  return (
    <div className="demo-stack">
      <CardFields showErrors={pressed} onValueChange={(_, state) => setValid(state.valid)} />
      <Button onClick={() => setPressed(true)}>{pressed && valid ? "This card is fine" : "Pay €25"}</Button>
    </div>
  );
}
