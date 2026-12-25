import { Component } from "@angular/core";
import { NEXA_TOOLBAR, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-toolbar-vertical",
  imports: [...NEXA_TOOLBAR, NexaButton],
  template: `
    <nexa-toolbar aria-label="Drawing" orientation="vertical" variant="elevated" fit>
      <button nexaButton>Select</button>
      <button nexaButton>Draw</button>
      <nexa-toolbar-separator />
      <button nexaButton>Text</button>
    </nexa-toolbar>
  `,
})
export default class ToolbarVerticalDemo {}
