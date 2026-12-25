import type { CurrencyGroup } from "@nexa-ui/core";
import { CurrencyPicker, ToggleGroup, ToggleGroupItem } from "@nexa-ui/react";
import { useState } from "react";

export default function Groups() {
  const [groupBy, setGroupBy] = useState<readonly string[]>(["continent"]);
  return (
    <div className="demo-stack">
      <ToggleGroup
        aria-label="Group by"
        variant="segmented"
        allowEmpty={false}
        value={groupBy}
        onValueChange={setGroupBy}
      >
        <ToggleGroupItem value="continent">Continent</ToggleGroupItem>
        <ToggleGroupItem value="letter">Letter</ToggleGroupItem>
        <ToggleGroupItem value="major">Major first</ToggleGroupItem>
      </ToggleGroup>
      <CurrencyPicker label="Currency" locale="en" groupBy={groupBy[0] as CurrencyGroup} />
    </div>
  );
}
