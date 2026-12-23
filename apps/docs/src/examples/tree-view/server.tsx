import type { TreeItemInput } from "@nexa-ui/core";
import { TreeView } from "@nexa-ui/react";

const years = [
  { value: "2026", label: "2026", lazy: true },
  { value: "2025", label: "2025", lazy: true },
];

// Stands in for a request to your server.
async function fetchReports(year: TreeItemInput): Promise<TreeItemInput[]> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return ["Spring", "Autumn"].map((label) => ({ value: `${year.value}-${label}`, label }));
}

export default function Server() {
  return <TreeView aria-label="Reports" items={years} loadChildren={fetchReports} />;
}
