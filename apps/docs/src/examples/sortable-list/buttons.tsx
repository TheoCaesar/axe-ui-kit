import { SortableList } from "@nexa-ui/react";
import { useState } from "react";
import { STEPS } from "../app-data";

export default function SortableListButtonsDemo() {
  const [steps, setSteps] = useState<readonly { value: string; label: string }[]>(STEPS);
  return (
    <div>
      <SortableList
        aria-label="Steps"
        items={steps}
        onItemsChange={setSteps}
        numbered
        moveButtons
        removable
      />
      <p>{steps.map((step) => step.label).join(", ")}</p>
    </div>
  );
}
