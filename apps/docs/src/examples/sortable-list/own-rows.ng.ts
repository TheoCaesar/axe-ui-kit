import { Component } from "@angular/core";
import { NEXA_SORTABLE_LIST, NexaBadge } from "@nexa-ui/angular";
import { STEPS } from "../app-data";

@Component({
  selector: "demo-sortable-list-own-rows",
  imports: [...NEXA_SORTABLE_LIST, NexaBadge],
  template: `
    <nexa-sortable-list ariaLabel="Most important first" [items]="steps" handle="none">
      <ng-template nexaSortableItem let-item let-index="index">
        <span style="display: flex; justify-content: space-between">
          {{ item.label }}
          @if (index === 0) {
            <span nexaBadge color="success">First</span>
          }
        </span>
      </ng-template>
    </nexa-sortable-list>
  `,
})
export default class SortableListOwnRowsDemo {
  readonly steps = STEPS;
}
