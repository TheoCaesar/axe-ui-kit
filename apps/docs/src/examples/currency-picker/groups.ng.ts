import { Component, computed, signal } from "@angular/core";
import { NEXA_TOGGLE_GROUP, NexaCurrencyPicker } from "@nexa-ui/angular";
import type { CurrencyGroup } from "@nexa-ui/core";

@Component({
  selector: "demo-currency-picker-groups",
  imports: [NexaCurrencyPicker, ...NEXA_TOGGLE_GROUP],
  template: `
    <div class="demo-stack">
      <nexa-toggle-group aria-label="Group by" variant="segmented" [allowEmpty]="false" [(value)]="chosen">
        <button nexaToggleItem value="continent">Continent</button>
        <button nexaToggleItem value="letter">Letter</button>
        <button nexaToggleItem value="major">Major first</button>
      </nexa-toggle-group>
      <nexa-currency-picker label="Currency" locale="en" [groupBy]="groupBy()" />
    </div>
  `,
})
export default class CurrencyPickerGroupsDemo {
  readonly chosen = signal<readonly string[]>(["continent"]);
  readonly groupBy = computed(() => this.chosen()[0] as CurrencyGroup);
}
