import { Component } from "@angular/core";
import { NEXA_BANK_CARD } from "@nexa-ui/angular";
import { BANK_CARD_STYLES } from "@nexa-ui/core";

@Component({
  selector: "demo-bank-card-two-colors",
  imports: [NEXA_BANK_CARD],
  template: `
    <div class="demo-row">
      @for (design of designs; track design) {
        <nexa-bank-card
          size="sm"
          color="#0f3d3e"
          secondaryColor="#f4b942"
          kind="Debit"
          holder="Ada Lovelace"
          number="4242"
          network="visa"
          expiry="0528"
          [design]="design"
          [bank]="design"
        />
      }
    </div>
  `,
})
export default class TwoColors {
  readonly designs = BANK_CARD_STYLES;
}
