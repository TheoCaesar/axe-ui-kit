import { Component } from "@angular/core";
import { NexaLink } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-link",
  imports: [NexaLink],
  template: `
    <a
      nexaLink
      href="#examples"
      [color]="args().color"
      [underline]="args().underline"
      [external]="args().external"
      [disabled]="args().disabled"
      >{{ args().text }}</a
    >
  `,
})
export default class PlayLink extends Play {}
