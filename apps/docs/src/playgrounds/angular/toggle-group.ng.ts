import { Component } from "@angular/core";
import { NEXA_TOGGLE_GROUP } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-toggle-group",
  imports: [NEXA_TOGGLE_GROUP],
  template: `
    <nexa-toggle-group
      aria-label="Period"
      [value]="['week']"
      [variant]="args().variant"
      [color]="args().color"
      [size]="args().size"
      [selection]="args().selection"
      [orientation]="args().orientation"
      [allowEmpty]="args().allowEmpty"
      [fullWidth]="args().fullWidth"
      [disabled]="args().disabled"
    >
      <button nexaToggleItem value="day">Day</button>
      <button nexaToggleItem value="week">Week</button>
      <button nexaToggleItem value="month">Month</button>
    </nexa-toggle-group>
  `,
})
export default class PlayToggleGroup extends Play {}
