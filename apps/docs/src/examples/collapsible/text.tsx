import { Collapsible } from "@nexa-ui/react";

export default function Text() {
  return (
    <div className="demo-field">
      <Collapsible label="Show details" openLabel="Hide details">
        Order 1042, paid with iDEAL on 3 May.
      </Collapsible>
    </div>
  );
}
