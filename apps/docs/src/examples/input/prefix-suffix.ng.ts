import { Component } from "@angular/core";
import { NexaInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-input-prefix-suffix",
  imports: [NexaInput],
  template: `
    <div class="demo-field">
      <nexa-input label="Website" placeholder="my-site" fullWidth>
        <span nexaPrefix>https://</span>
        <span nexaSuffix>.com</span>
      </nexa-input>
      <nexa-input label="Bio" [maxLength]="80" showCount helperText="Short is sweet." fullWidth />
    </div>
  `,
})
export default class PrefixSuffix {}
