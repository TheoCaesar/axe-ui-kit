import { Component } from "@angular/core";
import { NEXA_TOGGLE_GROUP } from "@nexa-ui/angular";

@Component({
  selector: "demo-toggle-group-several",
  imports: [...NEXA_TOGGLE_GROUP],
  template: `
    <nexa-toggle-group aria-label="Text style" selection="multiple" variant="ghost" [value]="['bold']">
      <button nexaToggleItem value="bold" aria-label="Bold"><b>B</b></button>
      <button nexaToggleItem value="italic" aria-label="Italic"><i>I</i></button>
      <button nexaToggleItem value="underline" aria-label="Underline"><u>U</u></button>
    </nexa-toggle-group>
  `,
})
export default class ToggleGroupSeveralDemo {}
