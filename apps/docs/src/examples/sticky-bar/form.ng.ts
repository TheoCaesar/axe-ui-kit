import { Component } from "@angular/core";
import { NexaButton, NexaInput, NexaStickyBar } from "@nexa-ui/angular";

@Component({
  selector: "demo-sticky-bar-form",
  imports: [NexaButton, NexaInput, NexaStickyBar],
  template: `
    <div style="height: 18rem; overflow: auto">
      <div class="demo-stack" style="padding: 0.25rem 0.25rem 1rem">
        @for (field of fields; track field) {
          <nexa-input [label]="field" fullWidth />
        }
      </div>
      <nexa-sticky-bar align="end">
        <button nexaButton variant="secondary">Cancel</button>
        <button nexaButton>Save</button>
      </nexa-sticky-bar>
    </div>
  `,
})
export default class Form {
  readonly fields = ["Name", "Street", "City", "Country", "Phone"];
}
