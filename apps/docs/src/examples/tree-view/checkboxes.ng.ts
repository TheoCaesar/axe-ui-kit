import { Component, signal } from "@angular/core";
import { NexaTreeView } from "@nexa-ui/angular";

@Component({
  selector: "demo-tree-view-checkboxes",
  imports: [NexaTreeView],
  template: `
    <div class="demo-stack">
      <nexa-tree-view
        ariaLabel="Regions"
        checkable
        [items]="regions"
        [expanded]="['europe', 'africa']"
        [(checked)]="checked"
      />
      <span>Ticked: {{ checked().join(", ") || "nothing" }}</span>
    </div>
  `,
})
export default class TreeViewCheckboxesDemo {
  readonly checked = signal<readonly string[]>(["nl"]);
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
