import { Component, computed, signal } from "@angular/core";
import { NEXA_SORTABLE_LIST } from "@nexa-ui/angular";
import { STEPS } from "../app-data";

@Component({
  selector: "demo-sortable-list-buttons",
  imports: [...NEXA_SORTABLE_LIST],
  template: `
    <nexa-sortable-list ariaLabel="Steps" [(items)]="steps" numbered moveButtons removable />
    <p>{{ names() }}</p>
  `,
})
export default class SortableListButtonsDemo {
  readonly steps = signal<readonly { value: string; label: string }[]>(STEPS);
  readonly names = computed(() =>
    this.steps()
      .map((step) => step.label)
      .join(", "),
  );
}
