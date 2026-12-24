import { Component, signal } from "@angular/core";
import { NexaInlineEdit } from "@nexa-ui/angular";

@Component({
  selector: "demo-inline-edit-lines",
  imports: [NexaInlineEdit],
  template: `
    <div class="demo-field">
      <nexa-inline-edit label="Description" multiline fullWidth [(value)]="description" />
    </div>
  `,
})
export default class Lines {
  readonly description = signal("New tiles behind the sink.\nThe floor stays.");
}
