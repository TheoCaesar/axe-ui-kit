import { Collapsible } from "@nexa-ui/react";

export default function Inline() {
  return (
    <Collapsible label="Show details" openLabel="Hide details" inline>
      Order 1042, paid with iDEAL on 3 May.
    </Collapsible>
  );
}
