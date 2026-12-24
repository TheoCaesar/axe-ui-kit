import { Component, signal } from "@angular/core";
import { NEXA_FLOATING_ACTION_BUTTON } from "@nexa-ui/angular";

@Component({
  selector: "demo-floating-action-button-actions",
  imports: [NEXA_FLOATING_ACTION_BUTTON],
  template: `
    <div style="position: relative; height: 16rem">
      You added: {{ last() }}
      <nexa-floating-action-button label="Add" position="absolute">
        <button nexaFabAction (click)="last.set('a photo')">Photo</button>
        <button nexaFabAction (click)="last.set('a file')">File</button>
        <button nexaFabAction (click)="last.set('a note')">Note</button>
      </nexa-floating-action-button>
    </div>
  `,
})
export default class Actions {
  readonly last = signal("nothing yet");
}
