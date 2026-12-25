import { Component, signal } from "@angular/core";
import { NEXA_TRANSACTION_LIST, NexaTransactionDetails } from "@nexa-ui/angular";
import { TODAY, TRANSACTIONS } from "../finance-data";

@Component({
  selector: "demo-transaction-list-open",
  imports: [NEXA_TRANSACTION_LIST, NexaTransactionDetails],
  template: `
    <div class="columns">
      <nexa-transaction-list
        locale="en"
        showTotals
        pressable
        [transactions]="transactions"
        [today]="today"
        [selected]="open().id"
        (pressed)="open.set($event)"
      />
      <nexa-transaction-details locale="en" variant="elevated" [transaction]="open()" />
    </div>
  `,
  styles: `
    .columns {
      display: grid;
      gap: 16px;
      align-items: start;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    }
  `,
})
export default class Open {
  readonly transactions = TRANSACTIONS;
  readonly today = TODAY;
  readonly open = signal(TRANSACTIONS[2]!);
}
