import { Component } from "@angular/core";
import { NexaTextarea } from "@nexa-ui/angular";

@Component({
  selector: "demo-textarea-grow",
  imports: [NexaTextarea],
  template: `
    <div class="demo-field">
      <nexa-textarea
        label="Message"
        helperText="Grows up to six lines."
        autoResize
        [rows]="2"
        [maxRows]="6"
        [maxLength]="280"
        showCount
        fullWidth
      />
    </div>
  `,
})
export default class Grow {}
