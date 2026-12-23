import { Component, signal } from "@angular/core";
import { NexaColorPanel } from "@nexa-ui/angular";

@Component({
  selector: "demo-color-picker-panel",
  imports: [NexaColorPanel],
  template: `
    <div class="demo-stack">
      <nexa-color-panel format="rgb" alpha [(value)]="color" />
      <code>{{ color() }}</code>
    </div>
  `,
})
export default class ColorPickerPanelDemo {
  readonly color = signal<string | null>("rgb(79 70 229 / 0.7)");
}
