import { Component } from "@angular/core";
import { NexaTagsInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-tags-input-emails",
  imports: [NexaTagsInput],
  template: `
    <nexa-tags-input
      label="Invite people"
      helperText="Paste a whole list if you like."
      placeholder="name@example.com"
      [value]="['zoe@example.com']"
      [delimiters]="[',', ';', ' ']"
      [transform]="toLowerCase"
      [validate]="isEmail"
      addOnBlur
      fullWidth
    />
  `,
})
export default class TagsInputEmailsDemo {
  readonly toLowerCase = (tag: string) => tag.toLowerCase();
  readonly isEmail = (tag: string) => /^\S+@\S+\.\S+$/.test(tag) || `${tag} is not an email address`;
}
