import { BankCard, Switch } from "@nexa-ui/react";
import { useState } from "react";

export default function Freeze() {
  const [frozen, setFrozen] = useState(true);
  return (
    <div className="demo-stack">
      <BankCard design="aurora" bank="Nexa Bank" number="4242" network="visa" expiry="0528" frozen={frozen} />
      <Switch checked={frozen} onCheckedChange={setFrozen}>
        Freeze this card
      </Switch>
    </div>
  );
}
