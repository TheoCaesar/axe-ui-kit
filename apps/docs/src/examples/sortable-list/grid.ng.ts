import { Component } from "@angular/core";
import { NEXA_SORTABLE_LIST } from "@nexa-ui/angular";
import { STEPS } from "../app-data";

@Component({
  selector: "demo-sortable-list-grid",
  imports: [...NEXA_SORTABLE_LIST],
  template: `<nexa-sortable-list
    ariaLabel="Widgets"
    [items]="steps"
    layout="grid"
    columns="3"
    variant="elevated"
  />`,
})
export default class SortableListGridDemo {
  readonly steps = STEPS;
}
