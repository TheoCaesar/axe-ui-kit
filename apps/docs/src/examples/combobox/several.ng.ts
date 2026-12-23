import { Component, signal } from "@angular/core";
import { NexaCombobox } from "@nexa-ui/angular";
import { countries } from "./countries";

@Component({
  selector: "demo-combobox-several",
  imports: [NexaCombobox],
  template: `
    <div class="demo-field">
      <nexa-combobox
        label="Countries"
        helperText="At most three."
        multiple
        [maxSelected]="3"
        clearable
        fullWidth
        [options]="countries"
        [(value)]="chosen"
      />
    </div>
  `,
})
export default class Several {
  readonly countries = countries;
  readonly chosen = signal<string | string[] | null>(["nl", "gh"]);
}
