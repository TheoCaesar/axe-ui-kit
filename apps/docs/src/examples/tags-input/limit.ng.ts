import { Component, signal } from "@angular/core";
import { NexaTagsInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-tags-input-limit",
  imports: [NexaTagsInput],
  template: `
    <nexa-tags-input
      label="Topics"
      helperText="At most three, 12 characters each."
      max="3"
      maxLength="12"
      clearable
      [(value)]="topics"
    />
  `,
})
export default class TagsInputLimitDemo {
  readonly topics = signal<readonly string[]>(["design", "code"]);
}
