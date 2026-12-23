import { Input, TreeView } from "@nexa-ui/react";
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

export default function Search() {
  const [query, setQuery] = useState("");
  return (
    <div className="demo-stack">
      <Input
        aria-label="Search regions"
        placeholder="Try ken"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <TreeView aria-label="Regions" items={regions} query={query} />
    </div>
  );
}
