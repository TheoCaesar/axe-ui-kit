import { Component } from "@angular/core";
import { NexaCardFields } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-card-fields",
  imports: [NexaCardFields],
  template: `<div style="width: min(340px, 80vw)">
    <nexa-card-fields
      [showName]="args().showName"
      [showErrors]="args().showErrors"
      [size]="args().size"
      [disabled]="args().disabled"
    />
  </div>`,
})
export default class PlayCardFields extends Play {}
