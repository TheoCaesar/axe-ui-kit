import { Component, signal } from "@angular/core";
import { NexaSwitch } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-switch",
  imports: [NexaSwitch],
  template: `
    <nexa-switch
      [(checked)]="checked"
      [helperText]="args().helperText"
      [color]="args().color"
      [size]="args().size"
      [labelPosition]="args().labelPosition"
      [showIcons]="args().showIcons"
      [loading]="args().loading"
      [readOnly]="args().readOnly"
      [disabled]="args().disabled"
      >{{ args().label }}</nexa-switch
    >
  `,
})
export default class PlaySwitch extends Play {
  readonly checked = signal(true);
}
