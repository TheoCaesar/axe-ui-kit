import { Component } from "@angular/core";
import { NexaAlert } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-alert",
  imports: [NexaAlert],
  template: `
    @for (closable of [args().closable]; track closable) {
      <nexa-alert
        alertRole="none"
        [alertTitle]="args().title"
        [status]="args().status"
        [variant]="args().variant"
        [closable]="closable"
        [bordered]="args().bordered"
        >{{ args().message }}</nexa-alert
      >
    }
  `,
})
export default class PlayAlert extends Play {}
