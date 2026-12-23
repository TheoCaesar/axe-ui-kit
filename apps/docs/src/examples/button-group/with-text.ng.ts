import { Component, signal } from "@angular/core";
import { NEXA_BUTTON_GROUP, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-button-group-with-text",
  imports: [NexaButton, NEXA_BUTTON_GROUP],
  template: `
    <nexa-button-group aria-label="Zoom" variant="ghost" size="sm">
      <button nexaButton aria-label="Zoom out" [disabled]="zoom() <= 50" (click)="zoom.set(zoom() - 25)">
        −
      </button>
      <span nexaButtonGroupText aria-live="polite">{{ zoom() }}%</span>
      <button nexaButton aria-label="Zoom in" [disabled]="zoom() >= 200" (click)="zoom.set(zoom() + 25)">
        +
      </button>
    </nexa-button-group>
  `,
})
export default class ButtonGroupWithTextDemo {
  readonly zoom = signal(100);
}
