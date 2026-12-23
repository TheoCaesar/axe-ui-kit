import { Component } from "@angular/core";
import type { TreeItemInput } from "@nexa-ui/core";
import { NexaTreeView } from "@nexa-ui/angular";

@Component({
  selector: "demo-tree-view-server",
  imports: [NexaTreeView],
  template: ` <nexa-tree-view ariaLabel="Reports" [items]="years" [loadChildren]="fetchReports" /> `,
})
export default class TreeViewServerDemo {
  readonly years = [
    { value: "2026", label: "2026", lazy: true },
    { value: "2025", label: "2025", lazy: true },
  ];

  // Stands in for a request to your server.
  readonly fetchReports = async (year: TreeItemInput): Promise<TreeItemInput[]> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return ["Spring", "Autumn"].map((label) => ({ value: `${year.value}-${label}`, label }));
  };
}
