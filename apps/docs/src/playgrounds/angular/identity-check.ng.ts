import { Component } from "@angular/core";
import { NexaIdentityCheck } from "@nexa-ui/angular";
import { wait } from "../../examples/finance-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-identity-check",
  imports: [NexaIdentityCheck],
  template: `<nexa-identity-check
    [send]="send"
    [variant]="args().variant"
    [bordered]="args().bordered"
    [selfie]="args().selfie"
    [status]="args().status"
  />`,
})
export default class PlayIdentityCheck extends Play {
  readonly send = () => wait();
}
