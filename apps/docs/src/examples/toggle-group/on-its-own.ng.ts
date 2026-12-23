import { Component, signal } from "@angular/core";
import { NexaToggle } from "@nexa-ui/angular";

@Component({
  selector: "demo-toggle-group-on-its-own",
  imports: [NexaToggle],
  template: ` <button nexaToggle variant="outline" color="primary" [(pressed)]="following">Follow</button> `,
})
export default class ToggleGroupOnItsOwnDemo {
  readonly following = signal(false);
}
