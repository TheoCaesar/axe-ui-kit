import { Component } from "@angular/core";
import { NexaPhoneInput } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-phone-input",
  imports: [NexaPhoneInput],
  template: `
    @for (country of [args().defaultCountry]; track country) {
      <nexa-phone-input
        [label]="args().label"
        [defaultCountry]="country"
        [size]="args().size"
        [variant]="args().variant"
        [required]="args().required"
        [disabled]="args().disabled"
      />
    }
  `,
})
export default class PlayPhoneInput extends Play {}
