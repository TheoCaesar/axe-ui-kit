import { Component, signal } from "@angular/core";
import { NexaPinPad } from "@nexa-ui/angular";
import { isRightCode, wait } from "../finance-data";

@Component({
  selector: "demo-pin-pad-check",
  imports: [NexaPinPad],
  template: `
    <nexa-pin-pad
      [label]="state() === 'right' ? 'Welcome back' : undefined"
      [loading]="state() === 'checking'"
      [error]="state() === 'wrong' ? wrong : null"
      (valueChange)="state.set('open')"
      (completed)="check($event)"
    />
  `,
})
export default class Check {
  readonly wrong = "That PIN isn't right.";
  readonly state = signal<"open" | "checking" | "wrong" | "right">("open");

  async check(pin: string): Promise<void> {
    this.state.set("checking");
    await wait(500); // Ask your server here.
    this.state.set(isRightCode(pin) ? "right" : "wrong");
  }
}
