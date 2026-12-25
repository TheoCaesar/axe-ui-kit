import { Component } from "@angular/core";
import { NexaLoanCalculator } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-loan-calculator",
  imports: [NexaLoanCalculator],
  template: `<nexa-loan-calculator
    locale="en"
    [variant]="args().variant"
    [bordered]="args().bordered"
    [currency]="args().currency"
    [fixedRate]="args().fixedRate"
    [hideType]="args().hideType"
    [hideChart]="args().hideChart"
    [hideSchedule]="args().hideSchedule"
  />`,
})
export default class PlayLoanCalculator extends Play {}
