import { Component, signal } from "@angular/core";
import { NexaInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-input-controlled",
  imports: [NexaInput],
  template: `
    <div class="demo-field">
      <nexa-input label="Your name" [(value)]="name" clearable fullWidth />
      <span>Hello {{ name() || "stranger" }}!</span>
    </div>
  `,
})
export default class Controlled {
  readonly name = signal("");
}
