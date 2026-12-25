import { ChoiceCard, ChoiceCards } from "@nexa-ui/react";
import { useState } from "react";

export default function ChoiceCardsMultipleDemo() {
  const [extras, setExtras] = useState<readonly string[]>(["wifi"]);
  return (
    <ChoiceCards
      label="Free extras"
      helperText={`Choose two. You have ${extras.length}.`}
      multiple
      max={2}
      columns={3}
      value={extras}
      onValueChange={setExtras}
    >
      <ChoiceCard value="wifi" title="Wifi" />
      <ChoiceCard value="lunch" title="Lunch" />
      <ChoiceCard value="parking" title="Parking" />
    </ChoiceCards>
  );
}
