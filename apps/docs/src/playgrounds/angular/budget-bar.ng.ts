import { Component } from "@angular/core";
import { NexaBudgetBar } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-budget-bar",
  imports: [NexaBudgetBar],
  template: `<nexa-budget-bar
    currency="EUR"
    locale="en"
    [label]="args().label"
    [spent]="args().spent"
    [limit]="args().limit"
    [color]="args().color"
    [elapsed]="args().elapsed"
    [compact]="args().compact"
    [shortAmounts]="args().shortAmounts"
    [uppercase]="args().uppercase"
  />`,
})
export default class PlayBudgetBar extends Play {}
