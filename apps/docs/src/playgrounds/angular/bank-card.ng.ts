import { Component } from "@angular/core";
import { NEXA_BANK_CARD } from "@nexa-ui/angular";
import { TEST_CARD } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-bank-card",
  imports: [NEXA_BANK_CARD],
  template: `<nexa-bank-card
    bank="Nexa Bank"
    holder="Ada Lovelace"
    [number]="card"
    expiry="0528"
    [design]="args().design"
    [size]="args().size"
    [color]="args().color"
    [secondaryColor]="args().secondaryColor"
    [network]="args().network"
    [kind]="args().kind"
    [frozen]="args().frozen"
    [flippable]="args().flippable"
    [revealable]="args().revealable"
    [hideChip]="args().hideChip"
    [hideContactless]="args().hideContactless"
    [bordered]="args().bordered"
  />`,
})
export default class PlayBankCard extends Play {
  readonly card = TEST_CARD;
}
