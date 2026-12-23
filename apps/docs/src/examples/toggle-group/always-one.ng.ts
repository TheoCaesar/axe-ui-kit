import { Component, signal } from "@angular/core";
import { NEXA_TOGGLE_GROUP } from "@nexa-ui/angular";

@Component({
  selector: "demo-toggle-group-always-one",
  imports: [...NEXA_TOGGLE_GROUP],
  template: `
    <div class="demo-row">
      <nexa-toggle-group aria-label="View" variant="segmented" [allowEmpty]="false" [(value)]="view">
        <button nexaToggleItem value="list">List</button>
        <button nexaToggleItem value="board">Board</button>
        <button nexaToggleItem value="calendar">Calendar</button>
      </nexa-toggle-group>
      <span>You see the {{ view()[0] }}.</span>
    </div>
  `,
})
export default class ToggleGroupAlwaysOneDemo {
  readonly view = signal<readonly string[]>(["list"]);
}
