import { Component } from "@angular/core";
import { NexaExchangeConverter } from "@nexa-ui/angular";
import { RATES } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-exchange-converter",
  imports: [NexaExchangeConverter],
  template: `<nexa-exchange-converter
    [rates]="rates"
    locale="en"
    [variant]="args().variant"
    [bordered]="args().bordered"
  />`,
})
export default class PlayExchangeConverter extends Play {
  readonly rates = RATES;
}
