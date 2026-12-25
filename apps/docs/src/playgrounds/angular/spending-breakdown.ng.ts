import { Component } from "@angular/core";
import { NEXA_SPENDING_BREAKDOWN } from "@nexa-ui/angular";
import { SPENDING } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-spending-breakdown",
  imports: [NEXA_SPENDING_BREAKDOWN],
  template: `<nexa-spending-breakdown
    label="Spending in December"
    [items]="items"
    currency="EUR"
    locale="en"
    [variant]="args().variant"
    [bordered]="args().bordered"
    [chart]="args().chart"
    [shortAmounts]="args().shortAmounts"
    [uppercase]="args().uppercase"
  />`,
})
export default class PlaySpendingBreakdown extends Play {
  readonly items = SPENDING;
}
