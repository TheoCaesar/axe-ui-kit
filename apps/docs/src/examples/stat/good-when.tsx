import { Stat } from "@nexa-ui/react";

export default function GoodWhen() {
  return (
    <Stat
      label="Response time"
      value={184}
      unit="ms"
      change={-8}
      goodWhen="down"
      changeVariant="badge"
      helpText="since yesterday"
    />
  );
}
