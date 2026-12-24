import { Component } from "@angular/core";
import { NexaCopyButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-copy-button-next-to-code",
  imports: [NexaCopyButton],
  template: `
    <div class="demo-row">
      <code>{{ command }}</code>
      <button
        nexaCopyButton
        [copyValue]="command"
        [labels]="{ copy: 'Copy the command' }"
        iconOnly
        size="sm"
      ></button>
    </div>
  `,
})
export default class NextToCode {
  readonly command = "npm create vite@latest";
}
