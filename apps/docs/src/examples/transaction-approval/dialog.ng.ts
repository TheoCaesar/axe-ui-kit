import { Component, signal } from "@angular/core";
import { NEXA_DIALOG, NexaButton, NexaTransactionApproval } from "@nexa-ui/angular";
import { isRightCode, wait } from "../finance-data";

@Component({
  selector: "demo-transaction-approval-dialog",
  imports: [NEXA_DIALOG, NexaButton, NexaTransactionApproval],
  template: `
    <button nexaButton (click)="open.set(true)">Pay €250</button>
    <nexa-dialog size="sm" ariaLabel="Approve this payment" [(open)]="open">
      <nexa-transaction-approval
        variant="plain"
        amount="250"
        locale="en"
        sentTo="+31 •••• 78"
        rejectable
        [items]="items"
        [approve]="check"
        [resend]="send"
        (rejected)="open.set(false)"
      />
    </nexa-dialog>
  `,
})
export default class InDialog {
  readonly open = signal(false);
  readonly items = [{ label: "To", value: "Ada Lovelace" }];
  readonly check = async (code: string) => {
    await wait(); // Ask your server here.
    return isRightCode(code);
  };
  readonly send = () => wait(300);
}
