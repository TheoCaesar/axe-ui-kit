import { TreeView } from "@nexa-ui/react";
import { useState } from "react";

const regions = [
  {
    value: "europe",
    label: "Europe",
    children: [
      { value: "nl", label: "Netherlands" },
      { value: "fr", label: "France" },
    ],
  },
  {
    value: "africa",
    label: "Africa",
    children: [
      { value: "ke", label: "Kenya" },
      { value: "gh", label: "Ghana" },
    ],
  },
];

export default function Checkboxes() {
  const [checked, setChecked] = useState<readonly string[]>(["nl"]);
  return (
    <div className="demo-stack">
      <TreeView
        aria-label="Regions"
        items={regions}
        checkable
        defaultExpanded={["europe", "africa"]}
        checked={checked}
        onCheckedChange={setChecked}
      />
      <span>Ticked: {checked.join(", ") || "nothing"}</span>
    </div>
  );
}
