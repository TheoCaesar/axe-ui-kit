import { Component } from "@angular/core";
import { NexaAmount } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-amount",
  imports: [NexaAmount],
  template: `<nexa-amount
    [value]="args().value"
    [currency]="args().currency"
    [locale]="args().locale"
    [size]="args().size"
    [sign]="args().sign"
    [color]="args().color"
    [smallCents]="args().smallCents"
    [compact]="args().compact"
    [uppercase]="args().uppercase"
    [hideAmount]="args().hidden"
    [crossed]="args().crossed"
  />`,
})
export default class PlayAmount extends Play {}
