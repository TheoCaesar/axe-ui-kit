import { ToggleGroup, ToggleGroupItem } from "@nexa-ui/react";
import { useState } from "react";

export default function AlwaysOne() {
  const [view, setView] = useState<readonly string[]>(["list"]);
  return (
    <div className="demo-row">
      <ToggleGroup
        aria-label="View"
        variant="segmented"
        allowEmpty={false}
        value={view}
        onValueChange={setView}
      >
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="board">Board</ToggleGroupItem>
        <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
      </ToggleGroup>
      <span>You see the {view[0]}.</span>
    </div>
  );
}
