import { Component } from "@angular/core";
import { NexaTransferForm } from "@nexa-ui/angular";
import { ACCOUNTS, PAYEES, wait } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-transfer-form",
  imports: [NexaTransferForm],
  template: `<nexa-transfer-form
    [accounts]="accounts"
    [payees]="payees"
    [send]="send"
    locale="en"
    [variant]="args().variant"
    [bordered]="args().bordered"
    [hideDate]="args().hideDate"
    [max]="args().max"
  />`,
})
export default class PlayTransferForm extends Play {
  readonly accounts = ACCOUNTS;
  readonly payees = PAYEES;
  readonly send = () => wait();
}
