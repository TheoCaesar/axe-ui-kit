import { Component } from "@angular/core";
import { NEXA_BANK_CARD } from "@nexa-ui/angular";
import { BANK_CARD_STYLES } from "@nexa-ui/core";
import { TEST_CARD } from "../finance-data";

@Component({
  selector: "demo-bank-card-designs",
  imports: [NEXA_BANK_CARD],
  template: `
    <div class="demo-row">
      @for (design of designs; track design) {
        <nexa-bank-card
          size="sm"
          holder="Ada Lovelace"
          expiry="0528"
          [design]="design"
          [bank]="design"
          [number]="number"
        />
      }
      <nexa-bank-card
        size="sm"
        design="waves"
        color="#0f766e"
        bank="your colour"
        holder="Ada Lovelace"
        expiry="0528"
        [number]="number"
      />
    </div>
  `,
})
export default class Designs {
  readonly designs = BANK_CARD_STYLES;
  readonly number = TEST_CARD;
}
