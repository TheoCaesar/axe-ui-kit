import { Component, signal } from "@angular/core";
import { NexaPhoneInput } from "@nexa-ui/angular";

@Component({
  selector: "demo-phone-input-value",
  imports: [NexaPhoneInput],
  template: `
    <nexa-phone-input label="Phone" defaultCountry="NL" [preferred]="['NL', 'BE']" [(value)]="phone" />
    <p>Your app gets: {{ phone() || "nothing yet" }}</p>
  `,
})
export default class PhoneInputValueDemo {
  readonly phone = signal("");
}
