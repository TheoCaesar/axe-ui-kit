import { Component } from "@angular/core";
import { NexaTagsInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-tags-input-below",
  imports: [NexaTagsInput],
  template: `
    <nexa-tags-input
      label="Guests"
      tagsPosition="below"
      placeholder="Type a name"
      [value]="['Ada Lovelace', 'Alan Turing', 'Grace Hopper']"
    />
  `,
})
export default class TagsInputBelowDemo {}
