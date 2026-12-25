import { Amount, Switch } from "@nexa-ui/react";
import { useState } from "react";

export default function Hide() {
  const [hidden, setHidden] = useState(true);
  return (
    <div className="demo-stack">
      <Amount value={2480.35} currency="EUR" locale="en" size="xl" smallCents hidden={hidden} />
      <Switch checked={hidden} onCheckedChange={setHidden}>
        Hide my balance
      </Switch>
    </div>
  );
}
