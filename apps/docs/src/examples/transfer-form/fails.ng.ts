import { Component, signal } from "@angular/core";
import { NexaTransferForm } from "@nexa-ui/angular";
import type { TransferDraft } from "@nexa-ui/core";
import { ACCOUNTS, PAYEES, wait } from "../finance-data";

@Component({
  selector: "demo-transfer-form-fails",
  imports: [NexaTransferForm],
  template: `
    <nexa-transfer-form
      locale="en"
      max="1000"
      [accounts]="accounts"
      [payees]="payees"
      [getFee]="getFee"
      [(value)]="draft"
      [send]="send"
    />
  `,
})
export default class Fails {
  readonly accounts = ACCOUNTS;
  readonly payees = PAYEES;
  readonly draft = signal<Partial<TransferDraft>>({
    from: "daily",
    to: "ada",
    amount: 250,
    reference: "Invoice 118",
  });
  readonly getFee = () => 1.5;
  readonly send = async () => {
    await wait();
    throw new Error("The other bank doesn't answer. No money was sent.");
  };
}
