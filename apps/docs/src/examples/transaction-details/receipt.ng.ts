import { Component } from "@angular/core";
import { NexaButton, NexaTransactionDetails } from "@nexa-ui/angular";
import { TRANSACTIONS } from "../finance-data";

@Component({
  selector: "demo-transaction-details-receipt",
  imports: [NexaButton, NexaTransactionDetails],
  template: `
    <nexa-transaction-details
      receipt
      brand="Nexa Bank"
      locale="en"
      [transaction]="transaction"
      [items]="[{ label: 'Paid with', value: 'Card •••• 4242' }]"
    >
      <button nexaButton nexaTransactionAction size="sm" (click)="print()">Print</button>
    </nexa-transaction-details>
  `,
})
export default class Receipt {
  readonly transaction = TRANSACTIONS[1]!;
  readonly print = () => window.print();
}
