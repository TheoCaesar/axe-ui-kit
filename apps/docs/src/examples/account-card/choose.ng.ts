import { Component, signal } from "@angular/core";
import { NexaAccountCard } from "@nexa-ui/angular";
import { ACCOUNTS } from "../finance-data";

@Component({
  selector: "demo-account-card-choose",
  imports: [NexaAccountCard],
  template: `
    <div style="display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr))">
      @for (account of accounts; track account.id) {
        <nexa-account-card
          pressable
          locale="en"
          [account]="account"
          [selected]="account.id === id()"
          (pressed)="id.set(account.id)"
        />
      }
    </div>
  `,
})
export default class Choose {
  readonly accounts = ACCOUNTS;
  readonly id = signal("daily");
}
