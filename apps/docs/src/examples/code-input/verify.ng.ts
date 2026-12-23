import { Component, signal } from "@angular/core";
import { NexaCodeInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-code-input-verify",
  imports: [NexaCodeInput],
  template: `
    <nexa-code-input
      label="Type 1234"
      length="4"
      (valueChange)="result.set('')"
      (completed)="result.set($event === '1234' ? 'right' : 'wrong')"
      [invalid]="result() === 'wrong'"
      errorText="That is not the right code."
      [helperText]="result() === 'right' ? 'Right!' : 'It is checked as soon as it is complete.'"
    />
  `,
})
export default class CodeInputVerifyDemo {
  readonly result = signal<"" | "right" | "wrong">("");
}
