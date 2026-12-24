import { Component } from "@angular/core";
import { NexaInlineEdit } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-inline-edit",
  imports: [NexaInlineEdit],
  template: `
    <nexa-inline-edit
      value="Summer campaign"
      [label]="args().label"
      [placeholder]="args().placeholder"
      [size]="args().size"
      [multiline]="args().multiline"
      [buttons]="args().buttons"
      [disabled]="args().disabled"
    />
  `,
})
export default class PlayInlineEdit extends Play {}
