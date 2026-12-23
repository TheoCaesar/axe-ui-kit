import { Component, signal } from "@angular/core";
import { NEXA_CHIP, NexaAvatar } from "@nexa-ui/angular";

@Component({
  selector: "demo-chip-actions",
  imports: [NEXA_CHIP, NexaAvatar],
  template: `
    <div class="demo-row">
      <nexa-chip variant="outline" clickable (chipClick)="asked.set(true)">
        <nexa-avatar nexaChipStart name="Ada Lovelace" />
        {{ asked() ? "Ada was asked" : "Ask Ada" }}
      </nexa-chip>
      <nexa-chip variant="outline" href="#route">Show route</nexa-chip>
    </div>
  `,
})
export default class Actions {
  readonly asked = signal(false);
}
