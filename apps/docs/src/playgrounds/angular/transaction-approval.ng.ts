import { Component } from "@angular/core";
import { NexaTransactionApproval } from "@nexa-ui/angular";
import { isRightCode, wait } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-transaction-approval",
  imports: [NexaTransactionApproval],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-transaction-approval
      currency="EUR"
      [items]="items"
      [approve]="approve"
      [resend]="resend"
      resendAfter="15"
      locale="en"
      [variant]="args().variant"
      [bordered]="args().bordered"
      [amount]="args().amount"
      [codeLength]="args().codeLength"
      [sentTo]="args().sentTo"
    />
  </div>`,
})
export default class PlayTransactionApproval extends Play {
  readonly items = [{ label: "To", value: "Ada Lovelace" }];
  readonly approve = async (code: string) => {
    await wait();
    return isRightCode(code);
  };
  readonly resend = () => wait(300);
}
