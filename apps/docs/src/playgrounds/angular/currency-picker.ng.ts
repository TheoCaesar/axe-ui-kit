import { Component } from "@angular/core";
import { NexaCurrencyPicker } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-currency-picker",
  imports: [NexaCurrencyPicker],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-currency-picker
      value="EUR"
      fullWidth
      [label]="args().label"
      [locale]="args().locale"
      [groupBy]="args().groupBy"
      [hideFlags]="args().hideFlags"
      [size]="args().size"
      [disabled]="args().disabled"
    />
  </div>`,
})
export default class PlayCurrencyPicker extends Play {}
