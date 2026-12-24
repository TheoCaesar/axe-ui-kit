import { Component, signal } from "@angular/core";
import { NexaInlineEdit } from "@nexa-ui/angular";

@Component({
  selector: "demo-inline-edit-check",
  imports: [NexaInlineEdit],
  template: `<nexa-inline-edit label="Name of the board" [(value)]="name" [validate]="check" size="lg" />`,
})
export default class Check {
  readonly name = signal("Kitchen plans");
  readonly check = (value: string) => (value.trim() ? null : "Give the board a name");
}
