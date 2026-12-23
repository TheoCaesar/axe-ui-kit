import { Component, signal } from "@angular/core";
import { NexaCombobox } from "@nexa-ui/angular";

@Component({
  selector: "demo-combobox-create",
  imports: [NexaCombobox],
  template: `
    <div class="demo-field">
      <nexa-combobox
        label="Tags"
        helperText="Type a new tag and press Enter."
        multiple
        creatable
        fullWidth
        [options]="tags()"
        (optionCreate)="add($event)"
      />
    </div>
  `,
})
export default class Create {
  readonly tags = signal(["bug", "docs", "design"].map((tag) => ({ value: tag, label: tag })));

  add(tag: string) {
    this.tags.update((all) => [...all, { value: tag, label: tag }]);
  }
}
