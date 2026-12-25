import { Component } from "@angular/core";
import { NEXA_TOOLBAR, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-toolbar-overflow",
  imports: [...NEXA_TOOLBAR, NexaButton],
  template: `
    <nexa-toolbar aria-label="Message" overflow="more" style="max-width: 320px">
      @for (action of actions; track action) {
        <button nexaButton>{{ action }}</button>
      }
    </nexa-toolbar>
  `,
})
export default class ToolbarOverflowDemo {
  readonly actions = ["Reply", "Forward", "Archive", "Move", "Print", "Delete"];
}
