import { Component, signal } from "@angular/core";
import { NEXA_BUTTON_GROUP, NEXA_MENU, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-button-group-split-button",
  imports: [NexaButton, NEXA_BUTTON_GROUP, NEXA_MENU],
  template: `
    <div class="demo-stack">
      <nexa-button-group aria-label="Save">
        <button nexaButton (click)="last.set('Saved')">Save</button>
        <button nexaButton iconOnly aria-label="More ways to save" [nexaMenuTrigger]="more">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <nexa-menu #more placement="bottom-end">
          <button nexaMenuItem (click)="last.set('Saved as a copy')">Save as a copy</button>
          <button nexaMenuItem (click)="last.set('Saved as a template')">Save as a template</button>
        </nexa-menu>
      </nexa-button-group>
      <span>{{ last() }}</span>
    </div>
  `,
})
export default class ButtonGroupSplitButtonDemo {
  readonly last = signal("Nothing saved yet");
}
