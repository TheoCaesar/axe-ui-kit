import { Component } from "@angular/core";
import { NexaButton, NexaPhoneInput, phoneValidator } from "@nexa-ui/angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";

@Component({
  selector: "demo-phone-input-form",
  imports: [NexaButton, NexaPhoneInput, ReactiveFormsModule],
  template: `
    <form style="display: grid; gap: 12px" (submit)="sent = true; $event.preventDefault()">
      <nexa-phone-input label="Mobile" defaultCountry="GB" [formControl]="phone" />
      <button nexaButton type="submit" [disabled]="phone.invalid">
        {{ sent ? "Sent" : "Send me a message" }}
      </button>
    </form>
  `,
})
export default class PhoneInputFormDemo {
  readonly phone = new FormControl("", [Validators.required, phoneValidator]);
  sent = false;
}
