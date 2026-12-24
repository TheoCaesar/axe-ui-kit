import { Component } from "@angular/core";
import { NexaStoreButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-store-button",
  imports: [NexaStoreButton],
  template: `
    <a
      nexaStoreButton
      href="#examples"
      target="_self"
      [store]="args().store"
      [variant]="args().variant"
      [size]="args().size"
    ></a>
  `,
})
export default class PlayStoreButton extends Play {}
