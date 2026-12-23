import { Component, signal } from "@angular/core";
import { NexaInput, NexaTreeView } from "@nexa-ui/angular";

@Component({
  selector: "demo-tree-view-search",
  imports: [NexaInput, NexaTreeView],
  template: `
    <div class="demo-stack">
      <nexa-input ariaLabel="Search regions" placeholder="Try ken" [(value)]="query" />
      <nexa-tree-view ariaLabel="Regions" [items]="regions" [query]="query()" />
    </div>
  `,
})
export default class TreeViewSearchDemo {
  readonly query = signal("");
  readonly regions = [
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
}
